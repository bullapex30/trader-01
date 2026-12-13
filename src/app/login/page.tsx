import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { GoogleSignInButton } from "./google-sign-in-button";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h1 className="text-center text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-center text-sm text-white/60">Sign in to continue to Trader-01</p>

          <div className="mt-8">
            <GoogleSignInButton />
          </div>

          <p className="mt-6 text-center text-xs text-white/40">
            By continuing you agree to our Terms and Privacy Policy.
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-white/50">
          New here?{" "}
          <Link href="/register" className="text-emerald-400 hover:text-emerald-300">Create an account</Link>
        </p>
        <p className="mt-3 text-center text-sm text-white/50">
          <Link href="/" className="hover:text-white">← Back to home</Link>
        </p>
      </div>
    </main>
  );
}
