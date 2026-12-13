import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { card, sampleBadge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Sample figures. TODO: protect this page (admin role) and read from the engine.
const stats = [
  ["Registered customers", "128"],
  ["Connected demo accounts", "42"],
  ["Connected live accounts", "0"],
  ["Active copy sessions", "39"],
  ["Disconnected accounts", "3"],
  ["Execution errors (24 h)", "2"],
  ["Copied trades (24 h)", "614"],
  ["API calls (24 h)", "18,240"],
];

const recentErrors = [
  { time: "13 Dec, 09:41", account: "81234567 · Exness", error: "Volume below broker minimum (0.005 → skipped)" },
  { time: "13 Dec, 07:12", account: "50012345 · IC Markets", error: "Disconnected, reconnected after 14 s" },
];

const resources = [
  ["CPU", 23],
  ["RAM", 41],
  ["Disk", 18],
] as const;

export default function AdminPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
            <span className={sampleBadge}>Sample data</span>
          </div>

          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(([k, v]) => (
              <li key={k} className={`${card} p-4`}>
                <p className="text-xs text-white/50">{k}</p>
                <p className="mt-1 font-mono text-2xl font-semibold">{v}</p>
              </li>
            ))}
          </ul>

          <div className="grid gap-4 lg:grid-cols-3">
            <section className={`${card} p-5 lg:col-span-2`}>
              <h2 className="font-semibold">Recent execution errors</h2>
              <ul className="mt-4 divide-y divide-white/10 text-sm">
                {recentErrors.map((e) => (
                  <li key={e.time} className="py-3">
                    <p className="text-white/50">{e.time} · {e.account}</p>
                    <p className="mt-1">{e.error}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${card} p-5`}>
              <h2 className="font-semibold">Server resources</h2>
              <ul className="mt-4 space-y-4 text-sm">
                {resources.map(([k, v]) => (
                  <li key={k}>
                    <div className="flex justify-between">
                      <span>{k}</span>
                      <span className="font-mono">{v}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-emerald-400" style={{ width: `${v}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
