export function InsightCard({ children }: { children: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-slate-700">
      {children}
    </div>
  );
}
