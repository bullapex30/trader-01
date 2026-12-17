from copyengine.engine import CopyEngine
from copyengine.models import AccountInfo, AccountType, CustomerConfig, LotMethod, SymbolSpec
from copyengine.providers.mock import MockProvider


def spec(name, contract=100.0, vmin=0.01, vmax=100.0, step=0.01, digits=2, ok=True):
    return SymbolSpec(name, contract, vmin, vmax, step, digits, ok)


def info(balance, equity=None, type=AccountType.DEMO, broker="Exness"):
    return AccountInfo("1", broker, "srv", type, balance, balance if equity is None else equity)


def setup(customers=None, master_balance=10_000):
    p = MockProvider()
    p.add_account("master", info(master_balance), [spec("XAUUSD"), spec("EURUSD", 100_000, digits=5)])
    p.add_account("a", info(1_000), [spec("XAUUSDm"), spec("EURUSDm", 100_000, digits=5)])
    p.add_account("b", info(5_000, broker="IC Markets"), [spec("XAUUSD.pro"), spec("EURUSD.pro", 100_000, digits=5)])
    customers = customers or [
        CustomerConfig("A", "a", LotMethod.BALANCE),
        CustomerConfig("B", "b", LotMethod.BALANCE),
    ]
    return p, CopyEngine(p, "master", customers, retry_delay=0)
