import { card } from "@/components/ui";

export type Column<T> = { key: string; label: string; align?: "right"; render: (row: T) => React.ReactNode };

export function TradeTable<T extends { ticket: string }>({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
}) {
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full min-w-[40rem] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-white/10 text-left text-white/50">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`px-4 py-3 font-medium ${c.align === "right" ? "text-right" : ""}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.ticket} className="border-b border-white/5 last:border-0">
              {columns.map((c) => (
                <td key={c.key} className={`px-4 py-3 font-mono ${c.align === "right" ? "text-right" : ""}`}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pnl({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span className={up ? "text-emerald-400" : "text-rose-400"}>
      {up ? "+" : "-"}${Math.abs(value).toFixed(2)}
    </span>
  );
}

export function Side({ side }: { side: string }) {
  return <span className={side === "BUY" ? "text-emerald-400" : "text-rose-400"}>{side}</span>;
}
