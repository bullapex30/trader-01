"""Where the engine keeps its memory: trade links, processed events, equity peaks.

In-memory for now; a PostgreSQL store with the same methods comes later.
"""

from __future__ import annotations

from .models import CopiedTrade


class InMemoryStore:
    def __init__(self) -> None:
        self._trades: dict[tuple[str, int], CopiedTrade] = {}
        self._processed: set[tuple[str, str]] = set()
        self._peaks: dict[str, float] = {}

    # Trade links (one map per customer)
    def get(self, customer_id: str, master_ticket: int) -> CopiedTrade | None:
        return self._trades.get((customer_id, master_ticket))

    def put(self, customer_id: str, master_ticket: int, trade: CopiedTrade) -> None:
        self._trades[(customer_id, master_ticket)] = trade

    def remove(self, customer_id: str, master_ticket: int) -> None:
        self._trades.pop((customer_id, master_ticket), None)

    def trades(self, customer_id: str) -> dict[int, CopiedTrade]:
        return {t: c for (cid, t), c in self._trades.items() if cid == customer_id}

    # Duplicate events
    def processed(self, customer_id: str, event_id: str) -> bool:
        return (customer_id, event_id) in self._processed

    def mark_processed(self, customer_id: str, event_id: str) -> None:
        self._processed.add((customer_id, event_id))

    # Drawdown
    def update_peak(self, customer_id: str, equity: float) -> float:
        peak = max(self._peaks.get(customer_id, equity), equity)
        self._peaks[customer_id] = peak
        return peak
