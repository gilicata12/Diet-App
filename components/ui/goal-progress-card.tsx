export function GoalProgressCard({
  label,
  value,
  target,
  unit,
}: {
  label: string;
  value?: number;
  target: number;
  unit: string;
}) {
  const safeValue = value ?? 0;
  const percent = Math.min(100, Math.round((safeValue / target) * 100));
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-sm font-medium text-slate-600">
          {Math.round(safeValue)}/{target} {unit}
        </p>
      </div>
      <div className="mt-3 h-3 rounded-full bg-slate-100">
        <div className="h-3 rounded-full bg-[var(--accent)] transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
