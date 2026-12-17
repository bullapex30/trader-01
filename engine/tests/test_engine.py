import asyncio

from copyengine.engine import CopyEngine, Status
from copyengine.models import AccountType, CustomerConfig, EventType, LotMethod, MasterEvent, PendingKind, Side
from copyengine.providers.base import ProviderError
from copyengine.sync import sync
from tests.helpers import info, setup, spec


def run(coro):
    return asyncio.run(coro)


def open_ev(ticket=1, eid="o1", side=Side.BUY, volume=1.0, sl=2640.0, tp=2670.0, symbol="XAUUSD"):
    return MasterEvent(eid, EventType.OPEN, ticket, symbol, side, volume=volume, price=2650.0, sl=sl, tp=tp)


def by_id(results):
    return {r.customer_id: r for r in results}


def test_buy_is_copied_with_proportional_lots_and_mapped_symbols():
    p, e = setup()
    r = by_id(run(e.handle(open_ev())))
    assert r["A"].status is Status.DONE and r["B"].status is Status.DONE
    a = next(iter(p.accounts["a"].orders.values()))
    b = next(iter(p.accounts["b"].orders.values()))
    assert (a.symbol, a.volume, a.side, a.sl, a.tp) == ("XAUUSDm", 0.1, Side.BUY, 2640.0, 2670.0)
    assert (b.symbol, b.volume) == ("XAUUSD.pro", 0.5)


def test_sell_then_partial_then_full_close():
    p, e = setup()
    run(e.handle(open_ev(side=Side.SELL)))
    run(e.handle(MasterEvent("c1", EventType.CLOSE, 1, "XAUUSD", volume=1.0, closed_volume=0.5)))
    assert next(iter(p.accounts["b"].orders.values())).volume == 0.25
    run(e.handle(MasterEvent("c2", EventType.CLOSE, 1, "XAUUSD", volume=0.5, closed_volume=0.5)))
    assert p.accounts["a"].orders == {} and p.accounts["b"].orders == {}
    assert e.store.trades("A") == {}


def test_sl_tp_change_is_copied():
    p, e = setup()
    run(e.handle(open_ev()))
    run(e.handle(MasterEvent("m1", EventType.MODIFY, 1, "XAUUSD", sl=2645.123, tp=2680.0)))
    o = next(iter(p.accounts["a"].orders.values()))
    assert (o.sl, o.tp) == (2645.12, 2680.0)


def test_same_event_twice_sends_one_order():
    p, e = setup()
    run(e.handle(open_ev()))
    again = by_id(run(e.handle(open_ev())))
    assert again["A"].status is Status.DUPLICATE
    assert len(p.accounts["a"].orders) == 1


def test_order_already_at_broker_after_a_crash_is_not_sent_again():
    p, e = setup()
    run(e.handle(open_ev()))
    # Engine restarts and forgets everything, then the same master trade arrives again.
    fresh = CopyEngine(p, "master", list(e.customers.values()), retry_delay=0)
    r = by_id(run(fresh.handle(open_ev(eid="o1-resent"))))
    assert "already at broker" in r["A"].detail
    assert len(p.accounts["a"].orders) == 1


def test_one_customer_failing_does_not_stop_the_others():
    p, e = setup()
    p.accounts["a"].fail_next.append(ProviderError("rejected", retryable=False))
    r = by_id(run(e.handle(open_ev())))
    assert r["A"].status is Status.FAILED and r["B"].status is Status.DONE


def test_temporary_errors_are_retried():
    p, e = setup()
    p.accounts["a"].fail_next += [ProviderError("timeout", retryable=True)] * 2
    assert by_id(run(e.handle(open_ev())))["A"].status is Status.DONE


def test_failed_event_can_be_handled_again():
    p, e = setup()
    p.accounts["a"].fail_next.append(ProviderError("rejected"))
    run(e.handle(open_ev()))
    assert by_id(run(e.handle(open_ev())))["A"].status is Status.DONE


def test_live_accounts_are_refused_unless_enabled():
    p, e = setup()
    p.accounts["a"].info = info(1_000, type=AccountType.LIVE)
    assert by_id(run(e.handle(open_ev())))["A"].status is Status.SKIPPED
    assert p.accounts["a"].orders == {}


def test_max_positions_and_max_lot():
    p, e = setup([CustomerConfig("A", "a", LotMethod.FIXED, fixed_lot=3, max_lot=0.5, max_positions=1)])
    run(e.handle(open_ev()))
    assert next(iter(p.accounts["a"].orders.values())).volume == 0.5
    assert by_id(run(e.handle(open_ev(ticket=2, eid="o2"))))["A"].status is Status.SKIPPED


def test_drawdown_limit_stops_new_trades_but_closes_still_copy():
    p, e = setup([CustomerConfig("A", "a", LotMethod.FIXED, max_drawdown_pct=20)])
    run(e.handle(open_ev()))
    p.set_equity("a", 790)
    r = by_id(run(e.handle(open_ev(ticket=2, eid="o2"))))
    assert r["A"].status is Status.SKIPPED and not e.customers["A"].enabled
    run(e.handle(MasterEvent("c1", EventType.CLOSE, 1, "XAUUSD", volume=1.0, closed_volume=1.0)))
    assert p.accounts["a"].orders == {}


def test_too_small_for_the_broker_is_skipped():
    p, e = setup(master_balance=1_000_000)   # customer A gets 0.001 lots
    r = by_id(run(e.handle(open_ev())))
    assert r["A"].status is Status.SKIPPED and "minimum" in r["A"].detail


def test_pending_order_place_modify_fill_and_cancel():
    p, e = setup()
    place = MasterEvent("p1", EventType.PENDING_PLACE, 7, "XAUUSD", pending_kind=PendingKind.BUY_LIMIT,
                        volume=1.0, price=2600.0, sl=2590.0, tp=2620.0)
    run(e.handle(place))
    o = next(iter(p.accounts["a"].orders.values()))
    assert (o.kind, o.price, o.volume) == (PendingKind.BUY_LIMIT, 2600.0, 0.1)
    run(e.handle(MasterEvent("p2", EventType.PENDING_MODIFY, 7, "XAUUSD", price=2605.0, sl=2595.0, tp=2625.0)))
    assert o.price == 2605.0
    run(e.handle(MasterEvent("p3", EventType.PENDING_CANCEL, 7, "XAUUSD")))
    assert p.accounts["a"].orders == {}


def test_symbol_without_match_is_skipped_for_that_customer_only():
    p, e = setup()
    p.accounts["a"].specs = [spec("EURUSDm", 100_000, digits=5)]
    r = by_id(run(e.handle(open_ev())))
    assert r["A"].status is Status.SKIPPED and r["B"].status is Status.DONE


def test_sync_closes_copies_of_closed_master_trades_and_drops_gone_ones():
    p, e = setup()
    run(e.handle(open_ev()))
    run(e.handle(open_ev(ticket=2, eid="o2")))
    p.accounts["master"].orders.clear()                        # master closed both while we were offline
    a_tickets = list(p.accounts["a"].orders)
    del p.accounts["a"].orders[a_tickets[0]]                   # customer A's first copy hit its SL
    rep = run(sync(e))
    assert ("A", 1) in rep.dropped and ("A", 2) in rep.closed
    assert p.accounts["a"].orders == {} and p.accounts["b"].orders == {}


def test_sync_reports_master_trades_never_copied():
    p, e = setup()
    run(p.market_order("master", "XAUUSD", Side.BUY, 1.0, None, None, "x"))
    rep = run(sync(e))
    assert {c for c, _ in rep.missed} == {"A", "B"}
