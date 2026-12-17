"""An in-memory provider for tests and local runs. No network, no real accounts."""

from __future__ import annotations

import itertools
from dataclasses import dataclass, field, replace

from ..models import AccountInfo, PendingKind, Position, Side, SymbolSpec
from .base import Provider, ProviderError


@dataclass
class MockOrder:
    ticket: int
    symbol: str
    volume: float
    side: Side | None
    kind: PendingKind | None
    price: float | None
    sl: float | None
    tp: float | None
    client_id: str


@dataclass
class MockAccount:
    info: AccountInfo
    specs: list[SymbolSpec]
    orders: dict[int, MockOrder] = field(default_factory=dict)
    fail_next: list[ProviderError] = field(default_factory=list)  # errors to raise on the next sends


class MockProvider(Provider):
    def __init__(self) -> None:
        self.accounts: dict[str, MockAccount] = {}
        self.calls: list[tuple[str, str]] = []  # (method, account_id), for tests
        self._tickets = itertools.count(1000)

    def add_account(self, account_id: str, info: AccountInfo, specs: list[SymbolSpec]) -> MockAccount:
        acct = MockAccount(info, specs)
        self.accounts[account_id] = acct
        return acct

    def set_equity(self, account_id: str, equity: float) -> None:
        a = self._acct(account_id)
        a.info = replace(a.info, equity=equity)

    def _acct(self, account_id: str) -> MockAccount:
        if account_id not in self.accounts:
            raise ProviderError(f"unknown account {account_id}")
        return self.accounts[account_id]

    def _send(self, method: str, account_id: str) -> MockAccount:
        self.calls.append((method, account_id))
        a = self._acct(account_id)
        if a.fail_next:
            raise a.fail_next.pop(0)
        return a

    async def account_info(self, account_id: str) -> AccountInfo:
        return self._acct(account_id).info

    async def symbols(self, account_id: str) -> list[SymbolSpec]:
        return self._acct(account_id).specs

    async def positions(self, account_id: str) -> list[Position]:
        return [
            Position(o.ticket, o.symbol, o.volume, is_pending=o.kind is not None)
            for o in self._acct(account_id).orders.values()
        ]

    async def find_by_client_id(self, account_id: str, client_id: str) -> int | None:
        for o in self._acct(account_id).orders.values():
            if o.client_id == client_id:
                return o.ticket
        return None

    async def market_order(self, account_id, symbol, side, volume, sl, tp, client_id) -> int:
        a = self._send("market_order", account_id)
        t = next(self._tickets)
        a.orders[t] = MockOrder(t, symbol, volume, side, None, None, sl, tp, client_id)
        return t

    async def pending_order(self, account_id, symbol, kind, volume, price, sl, tp, client_id) -> int:
        a = self._send("pending_order", account_id)
        t = next(self._tickets)
        a.orders[t] = MockOrder(t, symbol, volume, None, kind, price, sl, tp, client_id)
        return t

    async def close(self, account_id, ticket, volume=None) -> None:
        a = self._send("close", account_id)
        o = a.orders.get(ticket)
        if o is None:
            raise ProviderError(f"position {ticket} not found")
        if volume is None or volume >= o.volume:
            del a.orders[ticket]
        else:
            o.volume = round(o.volume - volume, 8)

    async def modify(self, account_id, ticket, sl, tp) -> None:
        a = self._send("modify", account_id)
        o = a.orders.get(ticket)
        if o is None:
            raise ProviderError(f"position {ticket} not found")
        o.sl, o.tp = sl, tp

    async def modify_pending(self, account_id, ticket, price, sl, tp) -> None:
        a = self._send("modify_pending", account_id)
        o = a.orders.get(ticket)
        if o is None:
            raise ProviderError(f"order {ticket} not found")
        o.price, o.sl, o.tp = price, sl, tp

    async def cancel_pending(self, account_id, ticket) -> None:
        a = self._send("cancel_pending", account_id)
        a.orders.pop(ticket, None)

    def fill_pending(self, account_id: str, ticket: int) -> None:
        """Test helper: the broker filled a pending order; it becomes a position."""
        o = self._acct(account_id).orders[ticket]
        o.side = Side.BUY if o.kind in (PendingKind.BUY_LIMIT, PendingKind.BUY_STOP) else Side.SELL
        o.kind = None
