"use client";

import { useState } from "react";
import { NotConnectedNotice } from "@/components/not-connected-notice";
import { hint, input, label, primaryButton } from "@/components/ui";
import { BROKERS, LOT_METHODS, type AccountType } from "@/lib/copy-trading";

// TODO: send to the backend over TLS, encrypt the password at rest, verify demo/live
// with the broker or API (never trust the customer's pick), then hand off to the engine.
export function ConnectForm() {
  const [type, setType] = useState<AccountType>("demo");
  const [tried, setTried] = useState(false);

  return (
    <form
      className="mt-8 space-y-6"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        // Clear the password from the page; nothing is sent anywhere yet.
        const pw = e.currentTarget.elements.namedItem("password");
        if (pw instanceof HTMLInputElement) pw.value = "";
        setTried(true);
      }}
    >
      <div>
        <label htmlFor="broker" className={label}>Broker</label>
        <select id="broker" name="broker" required defaultValue="" className={input}>
          <option value="" disabled>Choose your broker</option>
          {BROKERS.map((b) => (
            <option key={b} value={b} className="bg-background">{b}</option>
          ))}
        </select>
      </div>

      <div>
        <span className={label}>Platform</span>
        <p className="mt-2 flex h-11 items-center rounded-lg border border-white/10 bg-white/[0.02] px-3 text-white/70">
          MetaTrader 5
        </p>
      </div>

      <div>
        <label htmlFor="login" className={label}>MT5 login number</label>
        <input id="login" name="login" required inputMode="numeric" pattern="[0-9]{4,12}" className={input} />
      </div>

      <div>
        <label htmlFor="server" className={label}>Broker server</label>
        <input id="server" name="server" required placeholder="e.g. Exness-MT5Trial8" className={input} />
        <p className={hint}>Shown in your broker&apos;s account details or welcome email.</p>
      </div>

      <div>
        <label htmlFor="password" className={label}>Trading password</label>
        <input id="password" name="password" type="password" required autoComplete="off" className={input} />
        <p className={hint}>Your trading (master) password, not your broker website password.</p>
      </div>

      <fieldset>
        <legend className={label}>Account type</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(["demo", "live"] as const).map((t) => (
            <label
              key={t}
              className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm capitalize transition ${
                type === t ? "border-emerald-400 bg-emerald-500/10 text-white" : "border-white/15 text-white/70"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                className="sr-only"
              />
              {t}
            </label>
          ))}
        </div>
        <p className={hint}>
          {type === "live"
            ? "Live copying isn't available yet. We start with demo accounts."
            : "We check with your broker that the account really is a demo account."}
        </p>
      </fieldset>

      <div>
        <label htmlFor="lotMethod" className={label}>Lot sizing</label>
        <select id="lotMethod" name="lotMethod" defaultValue="balance" className={input}>
          {LOT_METHODS.map((m) => (
            <option key={m.value} value={m.value} className="bg-background">{m.label}</option>
          ))}
        </select>
        <p className={hint}>You can change this later in Copy settings.</p>
      </div>

      <button type="submit" disabled={type === "live"} className={`${primaryButton} w-full`}>
        Connect and start copying
      </button>

      {tried && (
        <NotConnectedNotice>
          Connecting isn&apos;t live yet. Your details were not sent or saved, and the password was cleared.
        </NotConnectedNotice>
      )}
    </form>
  );
}
