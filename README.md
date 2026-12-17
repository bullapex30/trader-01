# trader-01

Website for a multi-broker forex copy-trading service: customers connect their own MetaTrader 5
account and our cloud copies the master robot's trades into it. No MT5 install, no EA, no VPS for them.

The copy engine is in [`engine/`](engine/README.md) (Python, runs on a VPS, tested against a mock
provider; the MetaApi provider isn't built yet).

Website status: **screens only.** No form sends or saves anything yet, and every figure on the
dashboard and admin pages is labelled "Sample data".

## Stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- Deployed on Vercel; Supabase planned for accounts and data

## Pages

- `/` – home: how it works, features, brokers being tested
- `/register` – create an account (not wired yet)
- `/login` – sign in (Google sign-in not wired yet)
- `/dashboard` – balance, equity, P&L, drawdown, open positions, Start / Stop copying
- `/dashboard/connect` – connect an MT5 account: broker, login, server, trading password, demo / live, lot sizing
- `/dashboard/settings` – lot sizing method, multiplier, max lot, max open positions, drawdown stop
- `/dashboard/history` – closed trades
- `/admin` – customer, connection, error and server figures (not protected yet)

Shared lists (brokers, lot methods, sample figures) live in `src/lib/copy-trading.ts`.

## Before any of this goes live

- Trading passwords must only travel over TLS to our backend and be stored encrypted; never logged.
- Demo / live must be checked with the broker or API, never taken from the customer's choice.
- `/admin` and `/dashboard` need sign-in and role checks.
- Live copying needs legal advice (FEMA / RBI) and written API licences first.

## Develop

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
