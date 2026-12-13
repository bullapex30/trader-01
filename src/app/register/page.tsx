import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { card } from "@/components/ui";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create an account",
};

export default function RegisterPage() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className={`${card} mt-8 p-6 sm:p-8`}>
          <h1 className="text-center text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-2 text-center text-sm text-white/60">Then connect your MT5 account to start copying.</p>
          <RegisterForm />
        </div>

        <p className="mt-6 text-center text-sm text-white/50">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
