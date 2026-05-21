import type { DailyEntry } from "@/lib/types/models";
import { shortDate } from "@/lib/utils/date";

export function HistoryRow({ entry, onClick }: { entry: DailyEntry; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid w-full gap-3 rounded-3xl border border-[var(--border)] bg-white p-4 text-left shadow-[var(--shadow)] transition hover:border-slate-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-slate-900">{shortDate(entry.date)}</p>
          <p className="mt-1 text-sm text-slate-500">
            {entry.morningWeight ? `${entry.morningWeight} lb` : "No weight"} • {entry.calories ?? "—"} cal • {entry.proteinGrams ?? "—"}g protein
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{entry.steps ?? 0} steps</span>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{entry.stomachSymptoms}</span>
        {entry.bowelIssues !== "none" ? <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">{entry.bowelIssues}</span> : null}
        {entry.dairyConsumed ? <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">Dairy</span> : null}
        {entry.eggsConsumed ? <span className="rounded-full bg-yellow-100 px-3 py-1 text-yellow-700">Eggs</span> : null}
        {entry.workoutCompleted ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">{entry.workoutType}</span> : null}
      </div>
      {entry.notes ? <p className="text-sm text-slate-500">{entry.notes}</p> : null}
    </button>
  );
}
