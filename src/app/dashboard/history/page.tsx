import type { Metadata } from "next";
import { card, sampleBadge } from "@/components/ui";
import { Pnl, Side, TradeTable } from "@/components/dashboard/trade-table";
import { SAMPLE_HISTORY, money } from "@/lib/copy-trading";

export const metadata: Metadata = { title: "Trade history" };

type Trade = (typeof SAMPLE_HISTORY)[number];

export default function HistoryPage() {
  const total = SAMPLE_HISTORY.reduce((s, t) => s + t.pnl, 0);
  const wins = SAMPLE_HISTORY.filter((t) => t.pnl > 0).length;
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Trade history</h1>
        <span className={sampleBadge}>Sample data</span>
      </div>

      <ul className="grid grid-cols-3 gap-3">
        {[
          ["Closed trades", String(SAMPLE_HISTORY.length)],
          ["Win rate", `${Math.round((wins / SAMPLE_HISTORY.length) * 100)}%`],
          ["Net P&L", money(total)],
        ].map(([k, v]) => (
          <li key={k} className={`${card} p-4`}>
            <p className="text-xs text-white/50">{k}</p>
            <p className="mt-1 font-mono text-lg font-semibold">{v}</p>
          </li>
        ))}
      </ul>

      <TradeTable<Trade>
        caption="Closed trades"
        rows={SAMPLE_HISTORY}
        columns={[
          { key: "closedAt", label: "Closed", render: (t) => t.closedAt },
          { key: "symbol", label: "Symbol", render: (t) => t.symbol },
          { key: "side", label: "Side", render: (t) => <Side side={t.side} /> },
          { key: "lots", label: "Lots", align: "right", render: (t) => t.lots.toFixed(2) },
          { key: "open", label: "Open", align: "right", render: (t) => t.open },
          { key: "close", label: "Close", align: "right", render: (t) => t.close },
          { key: "pnl", label: "P&L", align: "right", render: (t) => <Pnl value={t.pnl} /> },
        ]}
      />
    </div>
  );
}
