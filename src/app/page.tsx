import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BROKERS } from "@/lib/copy-trading";

const steps = [
  { n: "1", title: "Create your account", body: "Register with your name and email." },
  { n: "2", title: "Connect your MT5 account", body: "Pick your broker and enter your MT5 login, server and trading password." },
  { n: "3", title: "Start copying", body: "Choose your lot sizing and press Start. Trades copy on our servers." },
];

const features = [
  {
    title: "Nothing to install",
    body: "No MT5 terminal, no Expert Advisor, no VPS. Your computer can stay off.",
    icon: "M4 6h16v10H4zM8 20h8M12 16v4",
  },
  {
    title: "Your lot sizing",
    body: "Fixed lot, proportional to balance or equity, a multiplier, or risk percentage.",
    icon: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  },
  {
    title: "Risk limits",
    body: "Set a maximum lot size and a maximum number of open positions.",
    icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z",
  },
  {
    title: "Full trade sync",
    body: "Opens, partial and full closes, Stop Loss and Take Profit changes, pending orders.",
    icon: "M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 1 0 1 6",
  },
  {
    title: "Watch anywhere",
    body: "Follow trades on this dashboard, the MT5 mobile app or your broker's WebTerminal.",
    icon: "M7 3h10v18H7zM11 18h2",
  },
  {
    title: "Stop any time",
    body: "One button stops copying. Your account and open trades stay yours.",
    icon: "M6 6h12v12H6z",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-96 max-w-3xl rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Demo accounts first
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Copy our trading robot into your own MT5 account.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-white/60 text-pretty">
              Connect your MetaTrader 5 account and our cloud copies every trade for you. No MT5 install,
              no Expert Advisor, no VPS.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="rounded-full bg-emerald-500 px-6 py-3 text-center font-medium text-black transition hover:bg-emerald-400"
              >
                Create an account
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-full border border-white/15 px-6 py-3 text-center font-medium text-white transition hover:bg-white/5"
              >
                How it works
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How it works</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((s) => (
                <li key={s.n} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <span className="grid size-10 place-items-center rounded-full bg-emerald-500 font-semibold text-black">
                    {s.n}
                  </span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-white/60">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Built for hands-off copying</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

        {/* Brokers */}
        <section id="brokers" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">MT5 brokers we&apos;re working on</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              We&apos;re testing these brokers now. Each one goes live only after it passes our checks.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {BROKERS.filter((b) => !b.startsWith("Other")).map((b) => (
                <li key={b} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Try it on a demo account</h2>
            <p className="mx-auto mt-3 max-w-md text-white/60">
              Start with a free broker demo account. No real money at risk.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-block w-full rounded-full bg-emerald-500 px-6 py-3 font-medium text-black transition hover:bg-emerald-400 sm:w-auto"
            >
              Create an account
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
