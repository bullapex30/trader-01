import type { Metadata } from "next";
import { ConnectForm } from "./connect-form";

export const metadata: Metadata = { title: "Trading account" };

export default function ConnectPage() {
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold tracking-tight">Connect your MT5 account</h1>
      <p className="mt-2 text-sm text-white/60">
        Use the login and server your broker gave you. You don&apos;t need to install MT5 or an EA.
      </p>
      <ConnectForm />
    </div>
  );
}
