import pytest

from copyengine.lots import SkipTrade
from copyengine.symbols import canonical, resolve
from tests.helpers import spec


@pytest.mark.parametrize("name", ["XAUUSD", "XAUUSDm", "XAUUSD.a", "XAUUSD.pro", "xauusd", "GOLD", "XAUUSD_i"])
def test_gold_names(name):
    assert canonical(name) == "XAUUSD"


def test_different_instruments_stay_different():
    assert canonical("XAGUSD") != canonical("XAUUSD")
    assert canonical("EURUSDm") == "EURUSD"


def test_resolve_prefers_exact_then_single_tradable():
    assert resolve("XAUUSD", [spec("XAUUSDm"), spec("EURUSDm")]).name == "XAUUSDm"
    assert resolve("XAUUSD", [spec("XAUUSD"), spec("XAUUSD.pro")]).name == "XAUUSD"
    assert resolve("XAUUSD", [spec("XAUUSD.a", ok=False), spec("XAUUSD.pro")]).name == "XAUUSD.pro"


def test_ambiguous_or_missing_is_refused():
    with pytest.raises(SkipTrade, match="override"):
        resolve("XAUUSD", [spec("XAUUSD.a"), spec("XAUUSD.pro")])
    with pytest.raises(SkipTrade):
        resolve("XAUUSD", [spec("EURUSD")])
    with pytest.raises(SkipTrade):
        resolve("XAUUSD", [spec("XAUUSDm", ok=False)])


def test_override_wins():
    assert resolve("XAUUSD", [spec("XAUUSD.a"), spec("XAUUSD.pro")], override="XAUUSD.a").name == "XAUUSD.a"
