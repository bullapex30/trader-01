"""Position sync: fix the trade links after a restart or a missed event.

- Master trade gone but the customer copy still open -> close the copy.
- Customer copy gone (SL / TP hit, closed by hand) -> drop the link.
- Master trade open but never copied -> reported only. Opening late, at a worse price, is
  the customer's choice, not something the engine does by itself.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from .engine import CopyEngine
from .providers.base import ProviderError


@dataclass
class SyncReport:
    closed: list[tuple[str, int]] = field(default_factory=list)       # (customer, master ticket)
    dropped: list[tuple[str, int]] = field(default_factory=list)
    missed: list[tuple[str, int]] = field(default_factory=list)
    failed: list[tuple[str, int, str]] = field(default_factory=list)


async def sync(engine: CopyEngine) -> SyncReport:
    report = SyncReport()
    master_open = {p.ticket for p in await engine.provider.positions(engine.master_account_id)}
    for cfg in engine.customers.values():
        links = engine.store.trades(cfg.customer_id)
        try:
            customer_open = {p.ticket for p in await engine.provider.positions(cfg.account_id)}
        except ProviderError as e:
            report.failed.append((cfg.customer_id, -1, str(e)))
            continue
        for master_ticket, copied in links.items():
            if copied.customer_ticket not in customer_open:
                engine.store.remove(cfg.customer_id, master_ticket)
                report.dropped.append((cfg.customer_id, master_ticket))
            elif master_ticket not in master_open:
                try:
                    if copied.is_pending:
                        await engine.provider.cancel_pending(cfg.account_id, copied.customer_ticket)
                    else:
                        await engine.provider.close(cfg.account_id, copied.customer_ticket)
                except ProviderError as e:
                    report.failed.append((cfg.customer_id, master_ticket, str(e)))
                    continue
                engine.store.remove(cfg.customer_id, master_ticket)
                report.closed.append((cfg.customer_id, master_ticket))
        if cfg.enabled:
            for t in master_open - set(links):
                report.missed.append((cfg.customer_id, t))
    return report
