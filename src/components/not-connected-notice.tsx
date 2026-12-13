// Shown wherever a form would need the backend that isn't built yet.
export function NotConnectedNotice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
      {children}
    </p>
  );
}
