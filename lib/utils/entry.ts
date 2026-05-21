import { formatISO } from "date-fns";
import { todayString } from "@/lib/utils/date";
import type { DailyEntry } from "@/lib/types/models";

export function createEmptyEntry(date = todayString()): DailyEntry {
  const now = formatISO(new Date());
  return {
    id: `entry-${date}`,
    date,
    morningWeight: undefined,
    bloodPressureSystolic: undefined,
    bloodPressureDiastolic: undefined,
    calories: undefined,
    proteinGrams: undefined,
    steps: undefined,
    workoutCompleted: false,
    workoutType: "none",
    dairyConsumed: false,
    eggsConsumed: false,
    stomachSymptoms: "none",
    bowelIssues: "none",
    waterIntake: undefined,
    sleepHours: undefined,
    glp1Brand: "none",
    glp1Dose: undefined,
    glp1InjectionSite: "none",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}

export function mergeEntry(existing: DailyEntry | undefined, partial: Partial<DailyEntry>): DailyEntry {
  const base = existing ?? createEmptyEntry(partial.date);
  return {
    ...base,
    ...partial,
    updatedAt: formatISO(new Date()),
  };
}

export function getEntryCompletion(entry: DailyEntry) {
  const checks = [
    entry.morningWeight !== undefined,
    entry.bloodPressureSystolic !== undefined && entry.bloodPressureDiastolic !== undefined,
    typeof entry.calories === "number" && entry.calories > 0,
    entry.steps !== undefined,
    entry.stomachSymptoms !== "none" || entry.bowelIssues !== "none" || entry.stomachSymptoms === "none",
  ];
  const completed = checks.filter(Boolean).length;
  return {
    completed,
    total: checks.length,
    percent: Math.round((completed / checks.length) * 100),
    done: completed >= 4,
  };
}

export function isSymptomDay(entry: DailyEntry) {
  return entry.stomachSymptoms !== "none" || entry.bowelIssues !== "none";
}
