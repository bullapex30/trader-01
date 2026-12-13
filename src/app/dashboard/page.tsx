import type { Metadata } from "next";
import Link from "next/link";
import { card, sampleBadge } from "@/components/ui";
import { CopyToggle } from "@/components/dashboard/copy-toggle";
import { Pnl, Side, TradeTable } from "@/components/dashboard/trade-table";
import { SAMPLE_ACCOUNT as a, SAMPLE_POSITIONS, money } from "@/lib/copy-trading";

export const metadata: Metadata = { title: "Dashboard" };

const stats = [
  { label: "Balance", value: money(a.balance) },
  { label: "Equity", value: money(a.equity) },
  { label: "Floating P&L", value: money(a.floatingPnl), tone: a.floatingPnl >= 0 },
  { label: "Closed P&L", value: money(a.closedPnl), tone: a.closedPnl >= 0 },
  { label: "Drawdown", value: `${a.drawdownPct.toFixed(1)}%` },
  { label: "Open positions", value: String(SAMPLE_POSITIONS.length) },
];

type Position = (typeof SAMPLE_POSITIONS)[number];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
            <span className={sampleBadge}>Sample data</span>
          </div>
          <p className="mt-2 text-sm text-white/60">
            {a.broker} · MT5 {a.login} · {a.server} ·{" "}
            <span className="uppercase">{a.type}</span> · Last sync {a.lastSync}
          </p>
        </div>
        <CopyToggle />
      </div>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {stats.map((s) => (
          <li key={s.label} className={`${card} p-4`}>
            <p className="text-xs text-white/50">{s.label}</p>
            <p
              className={`mt-1 font-mono text-lg font-semibold ${
                s.tone === undefined ? "" : s.tone ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {s.value}
            </p>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="text-lg font-semibold">Open positions</h2>
        <div className="mt-4">
          <TradeTable<Position>
            caption="Open positions"
            rows={SAMPLE_POSITIONS}
            columns={[
              { key: "symbol", label: "Symbol", render: (p) => p.symbol },
              { key: "side", label: "Side", render: (p) => <Side side={p.side} /> },
              { key: "lots", label: "Lots", align: "right", render: (p) => p.lots.toFixed(2) },
              { key: "open", label: "Open", align: "right", render: (p) => p.open },
              { key: "current", label: "Current", align: "right", render: (p) => p.current },
              { key: "sl", label: "SL", align: "right", render: (p) => p.sl },
              { key: "tp", label: "TP", align: "right", render: (p) => p.tp },
              { key: "pnl", label: "P&L", align: "right", render: (p) => <Pnl value={p.pnl} /> },
            ]}
          />
        </div>
        <p className="mt-3 text-sm text-white/50">
          You can also follow these trades in the MT5 mobile app or your broker&apos;s WebTerminal.{" "}
          <Link href="/dashboard/history" className="text-emerald-400 hover:text-emerald-300">See history</Link>
        </p>
      </section>
    </div>
  );
}
