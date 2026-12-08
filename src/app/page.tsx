import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

// Placeholder figures for the layout; replace with live market data later.
const markets = [
  { symbol: "BTC", name: "Bitcoin", price: "98,420.15", change: 2.41 },
  { symbol: "ETH", name: "Ethereum", price: "3,612.80", change: 1.12 },
  { symbol: "AAPL", name: "Apple", price: "241.37", change: -0.58 },
  { symbol: "NVDA", name: "Nvidia", price: "176.02", change: 3.07 },
];

const features = [
  {
    title: "Live watchlists",
    body: "Follow the stocks and crypto you care about in one clean view.",
    icon: "M3 12h4l3-8 4 16 3-8h4",
  },
  {
    title: "Trade journal",
    body: "Log entries, exits and notes, then see what actually works.",
    icon: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4",
  },
  {
    title: "Performance stats",
    body: "Win rate, P&L and drawdown, calculated for you automatically.",
    icon: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  },
];

const chart = [18, 24, 21, 30, 27, 36, 33, 42, 38, 47, 44, 55, 52, 61];

function Sparkline() {
  const max = Math.max(...chart);
  const min = Math.min(...chart);
  const pts = chart
    .map((v, i) => `${(i / (chart.length - 1)) * 100},${40 - ((v - min) / (max - min)) * 36 - 2}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-28 w-full" aria-hidden>
      <defs>
        <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgb(16 185 129)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="rgb(16 185 129)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,40 ${pts} 100,40`} fill="url(#fill)" />
      <polyline points={pts} fill="none" stroke="rgb(52 211 153)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-96 max-w-3xl rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Built for focused traders
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Trade with a clear head and a clear view.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/60 text-pretty">
                Trader-01 brings your watchlist, trade journal and performance stats together,
                so every decision is backed by data.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="rounded-full bg-emerald-500 px-6 py-3 text-center font-medium text-black transition hover:bg-emerald-400"
                >
                  Get started
                </Link>
                <Link
                  href="#features"
                  className="rounded-full border border-white/15 px-6 py-3 text-center font-medium text-white transition hover:bg-white/5"
                >
                  See features
                </Link>
              </div>
            </div>

            {/* Preview card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-2xl shadow-emerald-500/5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50">Portfolio value</p>
                  <p className="mt-1 font-mono text-3xl font-semibold">$24,318.40</p>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-sm text-emerald-400">
                  +4.82%
                </span>
              </div>
              <div className="mt-4">
                <Sparkline />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[
                  ["Win rate", "61%"],
                  ["Trades", "128"],
                  ["Avg R", "1.8"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/5 px-2 py-3">
                    <p className="text-xs text-white/50">{k}</p>
                    <p className="mt-1 font-mono font-semibold">{v}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-white/40">Sample data</p>
            </div>
          </div>
        </section>

        {/* Markets */}
        <section id="markets" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Markets at a glance</h2>
              <span className="text-xs text-white/40">Sample data</span>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {markets.map((m) => {
                const up = m.change >= 0;
                return (
                  <li key={m.symbol} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{m.symbol}</p>
                        <p className="text-sm text-white/50">{m.name}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-sm ${
                          up ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {up ? "+" : ""}
                        {m.change.toFixed(2)}%
                      </span>
                    </div>
                    <p className="mt-4 font-mono text-xl">${m.price}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Everything in one place</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {features.map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <span className="grid size-10 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5" aria-hidden>
                      <path d={f.icon} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-white/60">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ready to start?</h2>
            <p className="mx-auto mt-3 max-w-md text-white/60">Sign in and set up your first watchlist in under a minute.</p>
            <Link
              href="/login"
              className="mt-8 inline-block w-full rounded-full bg-emerald-500 px-6 py-3 font-medium text-black transition hover:bg-emerald-400 sm:w-auto"
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
