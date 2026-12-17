"""Lot sizing: the 5 methods, then rounding to the broker's volume rules."""

from __future__ import annotations

from decimal import ROUND_FLOOR, Decimal

from .models import AccountInfo, CustomerConfig, LotMethod, MasterEvent, SymbolSpec


class SkipTrade(Exception):
    """The trade can't be copied for this customer; the message says why."""


def raw_volume(
    cfg: CustomerConfig,
    event: MasterEvent,
    master: AccountInfo,
    customer: AccountInfo,
    master_spec: SymbolSpec,
    customer_spec: SymbolSpec,
) -> float:
    """Wanted lot size before the broker's rounding."""
    m = cfg.lot_method
    if m is LotMethod.FIXED:
        return cfg.fixed_lot  # a fixed lot is in the customer's own symbol, no contract scaling

    if m is LotMethod.RISK:
        if event.sl is None or event.price is None:
            raise SkipTrade("risk sizing needs an entry price and a Stop Loss on the master trade")
        distance = abs(event.price - event.sl)
        if distance <= 0:
            raise SkipTrade("Stop Loss is at the entry price")
        # Assumes the symbol's quote currency is the account currency (e.g. XAUUSD, EURUSD on USD).
        loss_per_lot = distance * customer_spec.contract_size
        return customer.balance * cfg.risk_pct / 100 / loss_per_lot

    if m is LotMethod.MULTIPLIER:
        vol = event.volume * cfg.multiplier
    elif m is LotMethod.BALANCE:
        if master.balance <= 0:
            raise SkipTrade("master balance is zero")
        vol = event.volume * customer.balance / master.balance
    elif m is LotMethod.EQUITY:
        if master.equity <= 0:
            raise SkipTrade("master equity is zero")
        vol = event.volume * customer.equity / master.equity
    else:  # pragma: no cover
        raise SkipTrade(f"unknown lot method {m}")

    # Same exposure when the two brokers use different contract sizes (e.g. 100 oz vs 10 oz gold).
    return vol * master_spec.contract_size / customer_spec.contract_size


def round_volume(volume: float, spec: SymbolSpec, max_lot: float) -> float:
    """Cap, then round DOWN to the volume step. Never rounds up to the minimum (that adds risk)."""
    cap = min(max_lot, spec.volume_max)
    v = Decimal(str(min(volume, cap)))
    step = Decimal(str(spec.volume_step))
    rounded = (v / step).to_integral_value(rounding=ROUND_FLOOR) * step
    if rounded < Decimal(str(spec.volume_min)):
        raise SkipTrade(f"{volume:.4f} lots is below the broker minimum {spec.volume_min} for {spec.name}")
    return float(rounded)


def partial_close_volume(copied_volume: float, closed: float, before: float, spec: SymbolSpec) -> float:
    """Lots to close on the customer copy for a master partial close.

    Keeps the same fraction. If what would be left is below the broker minimum, closes it all.
    Raises SkipTrade when the share is too small to close at all.
    """
    if before <= 0 or closed >= before:
        return copied_volume
    step = Decimal(str(spec.volume_step))
    want = Decimal(str(copied_volume)) * Decimal(str(closed)) / Decimal(str(before))
    vol = (want / step).to_integral_value(rounding=ROUND_FLOOR) * step
    minimum = Decimal(str(spec.volume_min))
    left = Decimal(str(copied_volume)) - vol
    if left < minimum:
        return copied_volume
    if vol < minimum:
        raise SkipTrade("partial close share is below the broker minimum; position kept")
    return float(vol)
