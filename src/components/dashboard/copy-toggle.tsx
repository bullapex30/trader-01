"use client";

import { useState } from "react";

// Sample only: flips the label on screen. The copy engine will own the real state.
export function CopyToggle() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex items-center gap-2 text-sm">
        <span className={`size-2 rounded-full ${on ? "bg-emerald-400" : "bg-white/30"}`} />
        {on ? "Copying" : "Stopped"}
      </span>
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        className={`inline-flex h-11 items-center justify-center rounded-full px-6 font-medium transition ${
          on ? "border border-rose-400/40 text-rose-300 hover:bg-rose-500/10" : "bg-emerald-500 text-black hover:bg-emerald-400"
        }`}
      >
        {on ? "Stop copying" : "Start copying"}
      </button>
    </div>
  );
}
