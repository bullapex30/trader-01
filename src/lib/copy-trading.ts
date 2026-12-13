// Shared lists for the copy-trading screens. Nothing here talks to a broker yet.

export type AccountType = "demo" | "live";

// Target integrations only, not confirmed compatibility.
export const BROKERS = [
  "Exness",
  "IC Markets",
  "Pepperstone",
  "XM",
  "HFM",
  "FBS",
  "FP Markets",
  "Vantage",
  "RoboForex",
  "Tickmill",
  "Other MT5 broker",
] as const;

export const LOT_METHODS = [
  { value: "fixed", label: "Fixed lot", hint: "The same lot size on every trade." },
  { value: "balance", label: "Proportional to balance", hint: "Your balance ÷ master balance × master lot." },
  { value: "equity", label: "Proportional to equity", hint: "Your equity ÷ master equity × master lot." },
  { value: "multiplier", label: "Lot multiplier", hint: "Master lot × your multiplier." },
  { value: "risk", label: "Risk percentage", hint: "Sized so each trade risks a set % of your balance." },
] as const;

export type LotMethod = (typeof LOT_METHODS)[number]["value"];

// Sample figures for layout only. Replace with engine data later.
export const SAMPLE_ACCOUNT = {
  broker: "Exness",
  login: "81234567",
  server: "Exness-MT5Trial8",
  type: "demo" as AccountType,
  balance: 1000,
  equity: 1012.4,
  floatingPnl: 12.4,
  closedPnl: 48.75,
  drawdownPct: 3.2,
  lastSync: "12 seconds ago",
};

export const SAMPLE_POSITIONS = [
  { ticket: "100231", symbol: "XAUUSDm", side: "BUY", lots: 0.02, open: 2648.1, current: 2652.35, sl: 2640, tp: 2665, pnl: 8.5 },
  { ticket: "100232", symbol: "EURUSDm", side: "SELL", lots: 0.05, open: 1.0512, current: 1.05042, sl: 1.056, tp: 1.045, pnl: 3.9 },
];

export const SAMPLE_HISTORY = [
  { ticket: "100190", symbol: "XAUUSDm", side: "BUY", lots: 0.02, open: 2631.4, close: 2639.9, closedAt: "12 Dec, 14:22", pnl: 17.0 },
  { ticket: "100187", symbol: "GBPUSDm", side: "SELL", lots: 0.04, open: 1.2741, close: 1.2718, closedAt: "12 Dec, 10:05", pnl: 9.2 },
  { ticket: "100181", symbol: "EURUSDm", side: "BUY", lots: 0.05, open: 1.0498, close: 1.0489, closedAt: "11 Dec, 18:41", pnl: -4.5 },
  { ticket: "100176", symbol: "XAUUSDm", side: "SELL", lots: 0.02, open: 2655.0, close: 2641.5, closedAt: "11 Dec, 09:12", pnl: 27.05 },
];

export function money(n: number) {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
