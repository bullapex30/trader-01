import pytest

from copyengine.lots import SkipTrade, partial_close_volume, raw_volume, round_volume
from copyengine.models import CustomerConfig, EventType, LotMethod, MasterEvent, Side
from tests.helpers import info, spec

EV = MasterEvent("e1", EventType.OPEN, 1, "XAUUSD", Side.BUY, volume=1.0, price=2650.0, sl=2640.0)
M, S = spec("XAUUSD"), spec("XAUUSDm")


def vol(method, customer=info(1_000), master=info(10_000), mspec=M, cspec=S, **kw):
    return raw_volume(CustomerConfig("c", "a", method, **kw), EV, master, customer, mspec, cspec)


def test_proportional_to_balance_matches_the_document_example():
    assert vol(LotMethod.BALANCE, customer=info(1_000)) == pytest.approx(0.1)   # 10%
    assert vol(LotMethod.BALANCE, customer=info(5_000)) == pytest.approx(0.5)   # 50%


def test_equity_fixed_multiplier():
    assert vol(LotMethod.EQUITY, customer=info(1_000, equity=2_000), master=info(10_000, equity=10_000)) == pytest.approx(0.2)
    assert vol(LotMethod.FIXED, fixed_lot=0.03) == 0.03
    assert vol(LotMethod.MULTIPLIER, multiplier=0.5) == pytest.approx(0.5)


def test_risk_percentage_uses_stop_loss_distance():
    # 1% of 1000 = $10; SL 10.0 away * 100 oz = $1000 per lot -> 0.01 lots
    assert vol(LotMethod.RISK, risk_pct=1.0) == pytest.approx(0.01)


def test_risk_without_stop_loss_is_skipped():
    ev = MasterEvent("e", EventType.OPEN, 1, "XAUUSD", Side.BUY, volume=1.0, price=2650.0)
    with pytest.raises(SkipTrade):
        raw_volume(CustomerConfig("c", "a", LotMethod.RISK), ev, info(10_000), info(1_000), M, S)


def test_different_contract_sizes_keep_the_same_exposure():
    # Master gold 100 oz per lot, customer 10 oz per lot -> 10x the lots.
    assert vol(LotMethod.MULTIPLIER, cspec=spec("GOLD", contract=10)) == pytest.approx(10.0)


def test_rounding_goes_down_to_the_step_and_caps():
    assert round_volume(0.237, spec("X", step=0.01), max_lot=5) == 0.23
    assert round_volume(0.25, spec("X", step=0.1), max_lot=5) == 0.2
    assert round_volume(9.0, spec("X", vmax=5), max_lot=10) == 5
    assert round_volume(9.0, spec("X"), max_lot=0.5) == 0.5


def test_below_minimum_is_skipped_not_rounded_up():
    with pytest.raises(SkipTrade):
        round_volume(0.004, spec("X"), max_lot=1)


def test_partial_close_keeps_the_fraction():
    s = spec("X")
    assert partial_close_volume(0.10, closed=0.5, before=1.0, spec=s) == 0.05
    assert partial_close_volume(0.10, closed=1.0, before=1.0, spec=s) == 0.10   # full
    # 0.10 x 60% = 0.06, leaving 0.04: below this broker's 0.05 minimum -> close it all
    assert partial_close_volume(0.10, closed=0.6, before=1.0, spec=spec("X", vmin=0.05)) == 0.10
    with pytest.raises(SkipTrade):
        partial_close_volume(0.10, closed=0.05, before=1.0, spec=s)             # share too small
