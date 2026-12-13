import type { Metadata } from "next";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Copy settings" };

export default function SettingsPage() {
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold tracking-tight">Copy settings</h1>
      <p className="mt-2 text-sm text-white/60">How big your copied trades are, and the limits we never go past.</p>
      <SettingsForm />
    </div>
  );
}
