"use client";

import { useState } from "react";
import { NotConnectedNotice } from "@/components/not-connected-notice";
import { input, label, primaryButton } from "@/components/ui";

// TODO: create the user with Supabase Auth and send the email verification link.
export function RegisterForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div>
        <label htmlFor="name" className={label}>Name</label>
        <input id="name" name="name" required autoComplete="name" className={input} />
      </div>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor="password" className={label}>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={input}
        />
        <p className="mt-1 text-xs text-white/50">At least 8 characters.</p>
      </div>
      <button type="submit" className={`${primaryButton} w-full`}>
        Create account
      </button>
      {sent && (
        <NotConnectedNotice>Sign-up isn&apos;t live yet. Nothing was sent or saved.</NotConnectedNotice>
      )}
    </form>
  );
}
