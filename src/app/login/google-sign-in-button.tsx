"use client";

import { useState } from "react";

// TODO: wire up Google sign-in (e.g. Supabase Auth with the Google provider).
export function GoogleSignInButton() {
  const [notice, setNotice] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setNotice(true)}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-4 py-3 font-medium text-black transition hover:bg-white/90 active:scale-[0.99]"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4.01-3.1z" />
          <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.27 6.61l4.01 3.1C6.22 6.88 8.87 4.77 12 4.77z" />
        </svg>
        Continue with Google
      </button>

      {notice && (
        <p role="status" className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-300">
          Google sign-in isn&apos;t set up yet. Coming soon.
        </p>
      )}
    </div>
  );
}
