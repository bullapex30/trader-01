"use client";

import { useState } from "react";
import { NotConnectedNotice } from "@/components/not-connected-notice";
import { hint, input, label, primaryButton } from "@/components/ui";
import { LOT_METHODS, type LotMethod } from "@/lib/copy-trading";

// TODO: save to the backend; the engine reads these before every copied order.
export function SettingsForm() {
  const [method, setMethod] = useState<LotMethod>("balance");
  const [saved, setSaved] = useState(false);
  const current = LOT_METHODS.find((m) => m.value === method);

  return (
    <form
      className="mt-8 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        setSaved(true);
      }}
    >
      <fieldset>
        <legend className={label}>Lot sizing</legend>
        <div className="mt-2 grid gap-2">
          {LOT_METHODS.map((m) => (
            <label
              key={m.value}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                method === m.value ? "border-emerald-400 bg-emerald-500/10" : "border-white/15"
              }`}
            >
              <input
                type="radio"
                name="method"
                value={m.value}
                checked={method === m.value}
                onChange={() => setMethod(m.value)}
                className="accent-emerald-500"
              />
              {m.label}
            </label>
          ))}
        </div>
        <p className={hint}>{current?.hint}</p>
      </fieldset>

      {method === "fixed" && (
        <div>
          <label htmlFor="fixedLot" className={label}>Lot size</label>
          <input id="fixedLot" name="fixedLot" type="number" min="0.01" step="0.01" defaultValue="0.01" className={input} />
        </div>
      )}
      {method === "multiplier" && (
        <div>
          <label htmlFor="multiplier" className={label}>Multiplier</label>
          <input id="multiplier" name="multiplier" type="number" min="0.01" step="0.01" defaultValue="1" className={input} />
        </div>
      )}
      {method === "risk" && (
        <div>
          <label htmlFor="risk" className={label}>Risk per trade (%)</label>
          <input id="risk" name="risk" type="number" min="0.1" max="10" step="0.1" defaultValue="1" className={input} />
          <p className={hint}>Needs a Stop Loss on the master trade.</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="maxLot" className={label}>Maximum lot size</label>
          <input id="maxLot" name="maxLot" type="number" min="0.01" step="0.01" defaultValue="0.5" className={input} />
        </div>
        <div>
          <label htmlFor="maxPositions" className={label}>Maximum open positions</label>
          <input id="maxPositions" name="maxPositions" type="number" min="1" step="1" defaultValue="5" className={input} />
        </div>
      </div>

      <div>
        <label htmlFor="maxDrawdown" className={label}>Stop copying at drawdown (%)</label>
        <input id="maxDrawdown" name="maxDrawdown" type="number" min="1" max="100" step="1" defaultValue="20" className={input} />
        <p className={hint}>Copying stops by itself if your account falls this far from its peak.</p>
      </div>

      <p className="text-xs text-white/50">
        Lots are rounded to your broker&apos;s minimum, maximum and step for each symbol.
      </p>

      <button type="submit" className={`${primaryButton} w-full`}>Save settings</button>
      {saved && <NotConnectedNotice>Saving isn&apos;t live yet. Nothing was saved.</NotConnectedNotice>}
    </form>
  );
}
