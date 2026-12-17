# Copy engine

Copies the master MT5 account's trades into customer MT5 accounts. Customers connect with their
MT5 login, server and trading password; the engine reaches every account through **one provider
API key** (MetaApi first) held on the server. Runs on a VPS, not on Vercel.

## What it does

| Master event | Customer action |
|---|---|
| New BUY / SELL | Opens a copy, sized by the customer's lot method |
| Partial close | Closes the same fraction (all of it if the rest would be below the broker minimum) |
| Full close | Closes the copy |
| SL / TP change | Same prices, rounded to the customer symbol's digits |
| Pending place / change / cancel | Same on the customer account |

- **Lot sizing:** fixed, proportional to balance, proportional to equity, multiplier, risk %.
  Scaled for different contract sizes, capped at the customer's max lot and the broker maximum,
  rounded **down** to the volume step. Below the broker minimum = skipped, never rounded up.
- **Symbol mapping:** `XAUUSD`, `XAUUSDm`, `XAUUSD.pro`, `GOLD` → same instrument. Exact name
  wins; several matches with no exact one = refused until a symbol override is set.
- **Duplicate orders:** each event is handled once per customer, and each order carries a
  client id (`cm<master ticket>`) so an order already at the broker is found, not sent again.
- **Risk limits:** max open positions, max lot, drawdown stop (turns copying off for that account).
  A stopped account gets no new trades, but its existing copies still close and update.
- **Demo / live:** taken from the provider (the broker), never from the customer. Live accounts
  are refused unless the engine is started with `allow_live=True`.
- **Errors:** one customer failing never stops the others. Temporary errors retry 3 times.
- **Sync** (`sync.py`, after a restart): closes copies of master trades that closed while the
  engine was off, drops links to copies already gone, and reports master trades never copied
  (it does not open them late by itself).

## Files

- `copyengine/models.py` – data types
- `copyengine/lots.py` – lot sizing and rounding
- `copyengine/symbols.py` – symbol mapping
- `copyengine/store.py` – trade links, processed events, equity peaks (in memory; PostgreSQL later)
- `copyengine/providers/base.py` – the provider interface
- `copyengine/providers/mock.py` – in-memory provider for tests
- `copyengine/providers/metaapi.py` – **not built yet**, plan inside
- `copyengine/engine.py` – the engine
- `copyengine/sync.py` – position sync

## Test

```bash
cd engine
pip install -r requirements-dev.txt
python -m pytest -q
```

## Still to build

1. MetaApi provider (needs a MetaApi account, `METAAPI_TOKEN` and a demo login to test).
2. Master trade collector: an MQL5 EA on the master account, or MetaApi streaming on the master,
   sending `MasterEvent`s to the engine.
3. PostgreSQL store, and a small API (FastAPI) for the website: connect account, start / stop,
   settings, balances, positions, history.
4. Risk-% sizing assumes the symbol's quote currency is the account currency (XAUUSD / EURUSD on
   a USD account); other pairs need a currency conversion.
