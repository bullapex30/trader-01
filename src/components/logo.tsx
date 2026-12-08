import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-emerald-500 text-black">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-5" aria-hidden>
          <path d="M3 17l6-6 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7h6v6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>Trader-01</span>
    </Link>
  );
}
