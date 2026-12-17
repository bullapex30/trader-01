"""The one interface the engine uses to reach an MT5 account.

A provider (MetaApi, another API, or the mock in tests) implements these methods. The engine
never imports a provider's SDK, so providers can be swapped without touching the engine.
Provider keys come from environment variables on the server, never from code.
"""

from __future__ import annotations

from abc import ABC, abstractmethod

from ..models import AccountInfo, PendingKind, Position, Side, SymbolSpec


class ProviderError(Exception):
    def __init__(self, message: str, retryable: bool = False) -> None:
        super().__init__(message)
        self.retryable = retryable


class Provider(ABC):
    @abstractmethod
    async def account_info(self, account_id: str) -> AccountInfo: ...

    @abstractmethod
    async def symbols(self, account_id: str) -> list[SymbolSpec]: ...

    @abstractmethod
    async def positions(self, account_id: str) -> list[Position]:
        """Open positions and pending orders."""

    @abstractmethod
    async def find_by_client_id(self, account_id: str, client_id: str) -> int | None:
        """Ticket of an open position / order already sent with this client id, if any."""

    @abstractmethod
    async def market_order(
        self, account_id: str, symbol: str, side: Side, volume: float,
        sl: float | None, tp: float | None, client_id: str,
    ) -> int: ...

    @abstractmethod
    async def pending_order(
        self, account_id: str, symbol: str, kind: PendingKind, volume: float, price: float,
        sl: float | None, tp: float | None, client_id: str,
    ) -> int: ...

    @abstractmethod
    async def close(self, account_id: str, ticket: int, volume: float | None = None) -> None:
        """Close a position; ``volume`` None = all of it."""

    @abstractmethod
    async def modify(self, account_id: str, ticket: int, sl: float | None, tp: float | None) -> None: ...

    @abstractmethod
    async def modify_pending(
        self, account_id: str, ticket: int, price: float, sl: float | None, tp: float | None,
    ) -> None: ...

    @abstractmethod
    async def cancel_pending(self, account_id: str, ticket: int) -> None: ...
