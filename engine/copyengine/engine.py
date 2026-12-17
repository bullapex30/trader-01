"""The copy engine: turns one master event into the right action on every customer account."""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from enum import Enum

from . import symbols
from .lots import SkipTrade, partial_close_volume, raw_volume, round_volume
from .models import AccountType, CopiedTrade, CustomerConfig, EventType, MasterEvent
from .providers.base import Provider, ProviderError
from .store import InMemoryStore

log = logging.getLogger("copyengine")


class Status(str, Enum):
    DONE = "done"
    SKIPPED = "skipped"
    FAILED = "failed"
    DUPLICATE = "duplicate"


@dataclass(frozen=True)
class CopyResult:
    customer_id: str
    status: Status
    detail: str = ""


class CopyEngine:
    def __init__(
        self,
        provider: Provider,
        master_account_id: str,
        customers: list[CustomerConfig],
        store: InMemoryStore | None = None,
        allow_live: bool = False,
        retries: int = 3,
        retry_delay: float = 0.5,
    ) -> None:
        self.provider = provider
        self.master_account_id = master_account_id
        self.customers = {c.customer_id: c for c in customers}
        self.store = store or InMemoryStore()
        self.allow_live = allow_live
        self.retries = retries
        self.retry_delay = retry_delay
        self._locks: dict[str, asyncio.Lock] = {}

    async def handle(self, event: MasterEvent) -> list[CopyResult]:
        """Copy one master event to every customer at the same time. One failure never stops the others."""
        master = await self.provider.account_info(self.master_account_id)
        master_specs = {s.name: s for s in await self.provider.symbols(self.master_account_id)}
        opening = event.type in (EventType.OPEN, EventType.PENDING_PLACE)
        # Stopped accounts get no new trades, but their existing copies still close and update.
        targets = [c for c in self.customers.values() if c.enabled or not opening]
        return list(await asyncio.gather(*(self._one(c, event, master, master_specs) for c in targets)))

    async def _one(self, cfg, event, master, master_specs) -> CopyResult:
        # One event at a time per customer, so a close never overtakes its open.
        lock = self._locks.setdefault(cfg.customer_id, asyncio.Lock())
        async with lock:
            if self.store.processed(cfg.customer_id, event.event_id):
                return CopyResult(cfg.customer_id, Status.DUPLICATE, "event already handled")
            try:
                detail = await self._dispatch(cfg, event, master, master_specs)
                result = CopyResult(cfg.customer_id, Status.DONE, detail)
            except SkipTrade as e:
                result = CopyResult(cfg.customer_id, Status.SKIPPED, str(e))
            except ProviderError as e:
                log.warning("copy failed customer=%s event=%s: %s", cfg.customer_id, event.event_id, e)
                return CopyResult(cfg.customer_id, Status.FAILED, str(e))  # not marked: may be retried
            self.store.mark_processed(cfg.customer_id, event.event_id)
            return result

    async def _dispatch(self, cfg, event, master, master_specs) -> str:
        t = event.type
        if t in (EventType.OPEN, EventType.PENDING_PLACE):
            return await self._open(cfg, event, master, master_specs)
        copied = self.store.get(cfg.customer_id, event.ticket)
        if copied is None:
            raise SkipTrade("this master trade was not copied to this account")
        acct = cfg.account_id
        if t is EventType.CLOSE:
            vol = partial_close_volume(copied.volume, event.closed_volume, event.volume, copied.spec)
            await self._retry(self.provider.close, acct, copied.customer_ticket, None if vol >= copied.volume else vol)
            if vol >= copied.volume:
                self.store.remove(cfg.customer_id, event.ticket)
                return f"closed {copied.volume} lots"
            copied.volume = round(copied.volume - vol, 8)
            return f"closed {vol} lots, {copied.volume} left"
        if t is EventType.MODIFY:
            sl, tp = _px(event.sl, copied.spec.digits), _px(event.tp, copied.spec.digits)
            await self._retry(self.provider.modify, acct, copied.customer_ticket, sl, tp)
            return f"SL {sl} TP {tp}"
        if t is EventType.PENDING_MODIFY:
            d = copied.spec.digits
            await self._retry(
                self.provider.modify_pending, acct, copied.customer_ticket,
                _px(event.price, d), _px(event.sl, d), _px(event.tp, d),
            )
            return "pending order changed"
        if t is EventType.PENDING_CANCEL:
            await self._retry(self.provider.cancel_pending, acct, copied.customer_ticket)
            self.store.remove(cfg.customer_id, event.ticket)
            return "pending order cancelled"
        if t is EventType.PENDING_FILL:
            # The customer's own order fills at their broker; nothing to send.
            copied.is_pending = False
            return "noted fill"
        raise SkipTrade(f"unknown event type {t}")  # pragma: no cover

    async def _open(self, cfg: CustomerConfig, event, master, master_specs) -> str:
        if not cfg.enabled:
            raise SkipTrade("copying is stopped for this account")
        if self.store.get(cfg.customer_id, event.ticket):
            raise SkipTrade("already copied")

        acct = await self.provider.account_info(cfg.account_id)
        if acct.type is AccountType.LIVE and not self.allow_live:
            raise SkipTrade("live accounts are not enabled")

        peak = self.store.update_peak(cfg.customer_id, acct.equity)
        if peak > 0 and (peak - acct.equity) / peak * 100 >= cfg.max_drawdown_pct:
            cfg.enabled = False
            raise SkipTrade(f"drawdown limit {cfg.max_drawdown_pct}% reached; copying stopped")
        if len(self.store.trades(cfg.customer_id)) >= cfg.max_positions:
            raise SkipTrade(f"maximum {cfg.max_positions} open positions reached")

        master_spec = master_specs.get(event.symbol)
        if master_spec is None:
            raise SkipTrade(f"no contract specification for master symbol {event.symbol}")
        spec = symbols.resolve(
            event.symbol, await self.provider.symbols(cfg.account_id), cfg.symbol_overrides.get(event.symbol)
        )
        volume = round_volume(raw_volume(cfg, event, master, acct, master_spec, spec), spec, cfg.max_lot)
        d = spec.digits
        sl, tp = _px(event.sl, d), _px(event.tp, d)

        # Same id every time for this master ticket, so a resend after a crash is spotted.
        client_id = f"cm{event.ticket}"
        existing = await self.provider.find_by_client_id(cfg.account_id, client_id)
        pending = event.type is EventType.PENDING_PLACE
        if existing is not None:
            ticket = existing
        elif pending:
            if event.pending_kind is None or event.price is None:
                raise SkipTrade("pending order without a type or price")
            ticket = await self._retry(
                self.provider.pending_order, cfg.account_id, spec.name, event.pending_kind,
                volume, _px(event.price, d), sl, tp, client_id,
            )
        else:
            if event.side is None:
                raise SkipTrade("market order without a side")
            ticket = await self._retry(
                self.provider.market_order, cfg.account_id, spec.name, event.side, volume, sl, tp, client_id,
            )
        self.store.put(cfg.customer_id, event.ticket, CopiedTrade(ticket, spec.name, volume, spec, pending))
        what = event.pending_kind.value if pending else event.side.value
        return f"{what} {volume} {spec.name}" + (" (already at broker)" if existing is not None else "")

    async def _retry(self, fn, *args):
        delay = self.retry_delay
        for attempt in range(1, self.retries + 1):
            try:
                return await fn(*args)
            except ProviderError as e:
                if not e.retryable or attempt == self.retries:
                    raise
                await asyncio.sleep(delay)
                delay *= 2


def _px(price: float | None, digits: int) -> float | None:
    return None if price is None else round(price, digits)
