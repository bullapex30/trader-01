"""Plain data types shared by every module. No broker or provider code here."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum


class Side(str, Enum):
    BUY = "BUY"
    SELL = "SELL"


class PendingKind(str, Enum):
    BUY_LIMIT = "BUY_LIMIT"
    SELL_LIMIT = "SELL_LIMIT"
    BUY_STOP = "BUY_STOP"
    SELL_STOP = "SELL_STOP"


class AccountType(str, Enum):
    DEMO = "demo"
    LIVE = "live"


class LotMethod(str, Enum):
    FIXED = "fixed"
    BALANCE = "balance"
    EQUITY = "equity"
    MULTIPLIER = "multiplier"
    RISK = "risk"


class EventType(str, Enum):
    OPEN = "open"                      # new market position (BUY / SELL)
    CLOSE = "close"                    # full or partial close
    MODIFY = "modify"                  # SL / TP change on a position
    PENDING_PLACE = "pending_place"
    PENDING_MODIFY = "pending_modify"
    PENDING_CANCEL = "pending_cancel"
    PENDING_FILL = "pending_fill"      # master pending order became a position


@dataclass(frozen=True)
class MasterEvent:
    """One trade event from the master account.

    In MT5 a position keeps the ticket of the order that opened it, so ``ticket`` is the same
    for a pending order and the position it turns into.
    """

    event_id: str                      # unique per event; used to drop duplicates
    type: EventType
    ticket: int
    symbol: str
    side: Side | None = None
    pending_kind: PendingKind | None = None
    volume: float = 0.0                # OPEN / PENDING_PLACE: lots; CLOSE: lots before closing
    closed_volume: float = 0.0         # CLOSE only: lots closed by this event
    price: float | None = None         # entry price (OPEN) or order price (pending)
    sl: float | None = None
    tp: float | None = None


@dataclass(frozen=True)
class SymbolSpec:
    name: str
    contract_size: float
    volume_min: float
    volume_max: float
    volume_step: float
    digits: int
    trade_allowed: bool = True


@dataclass(frozen=True)
class AccountInfo:
    login: str
    broker: str
    server: str
    type: AccountType                  # as reported by the broker / provider, never the customer
    balance: float
    equity: float
    currency: str = "USD"
    hedging: bool = True


@dataclass(frozen=True)
class Position:
    ticket: int
    symbol: str
    volume: float
    is_pending: bool = False


@dataclass
class CustomerConfig:
    customer_id: str
    account_id: str                    # the provider's id for this MT5 account
    lot_method: LotMethod = LotMethod.BALANCE
    fixed_lot: float = 0.01
    multiplier: float = 1.0
    risk_pct: float = 1.0
    max_lot: float = 1.0
    max_positions: int = 10
    max_drawdown_pct: float = 30.0
    enabled: bool = True
    symbol_overrides: dict[str, str] = field(default_factory=dict)  # master symbol -> customer symbol


@dataclass
class CopiedTrade:
    """Link between one master ticket and the customer's copy of it."""

    customer_ticket: int
    symbol: str
    volume: float
    spec: SymbolSpec
    is_pending: bool = False
