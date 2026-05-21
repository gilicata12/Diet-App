import type { DailyEntry } from "@/lib/types/models";

export const STORAGE_KEYS = {
  entries: "daily-health-tracker.entries.v1",
  foods: "daily-health-tracker.foods.v1",
  settings: "daily-health-tracker.settings.v1",
} as const;

export const symptomSeverityScore: Record<DailyEntry["stomachSymptoms"], number> = {
  none: 0,
  mild: 1,
  moderate: 2,
  severe: 3,
};

export const bowelIssueScore: Record<DailyEntry["bowelIssues"], number> = {
  none: 0,
  bloating: 1,
  cramps: 1,
  "loose stool": 2,
  diarrhea: 3,
};
