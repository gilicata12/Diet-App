import { dailyEntrySchema, csvFieldOrder, type DailyEntry } from "@/lib/types/models";
import { mergeEntry } from "@/lib/utils/entry";

const headerLabels: Record<keyof DailyEntry, string> = {
  date: "Date",
  morningWeight: "Morning Weight",
  bloodPressureSystolic: "Blood Pressure Systolic",
  bloodPressureDiastolic: "Blood Pressure Diastolic",
  calories: "Calories",
  proteinGrams: "Protein Grams",
  steps: "Steps",
  workoutCompleted: "Workout Completed",
  workoutType: "Workout Type",
  dairyConsumed: "Dairy Consumed",
  eggsConsumed: "Eggs Consumed",
  stomachSymptoms: "Stomach Symptoms",
  bowelIssues: "Bowel Issues",
  waterIntake: "Water Intake",
  sleepHours: "Sleep Hours",
  glp1Brand: "GLP-1 Brand",
  glp1Dose: "GLP-1 Dose",
  glp1InjectionSite: "GLP-1 Injection Site",
  notes: "Notes",
  id: "ID",
  createdAt: "Created At",
  updatedAt: "Updated At",
};

function escapeCsv(value: string) {
  if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
    return `"${value.replaceAll("\"", "\"\"")}"`;
  }
  return value;
}

export function entriesToCsv(entries: DailyEntry[]) {
  const headers = csvFieldOrder.map((field) => headerLabels[field]).join(",");
  const rows = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) =>
      csvFieldOrder
        .map((field) => {
          const value = entry[field];
          if (value === undefined) return "";
          return escapeCsv(String(value));
        })
        .join(","),
    );
  return [headers, ...rows].join("\n");
}

function splitCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let insideQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === "\"") {
      if (insideQuotes && line[i + 1] === "\"") {
        current += "\"";
        i += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  values.push(current);
  return values;
}

function maybeNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : value;
}

export function importEntriesFromCsv(csv: string, existingEntries: DailyEntry[]) {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) {
    return { entries: existingEntries, imported: 0, invalid: 0 };
  }

  const headers = splitCsvLine(lines[0]);
  const labelToField = new Map(Object.entries(headerLabels).map(([key, label]) => [label, key]));
  const fieldOrder = headers.map((label) => labelToField.get(label) as keyof DailyEntry | undefined);

  let imported = 0;
  let invalid = 0;
  const byDate = new Map(existingEntries.map((entry) => [entry.date, entry]));

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const values = splitCsvLine(line);
    const partial: Partial<DailyEntry> = {};

    fieldOrder.forEach((field, index) => {
      if (!field) return;
      const rawValue = values[index] ?? "";
      if (rawValue === "") return;
      if (["workoutCompleted", "dairyConsumed", "eggsConsumed"].includes(field)) {
        partial[field] = (rawValue.toLowerCase() === "true") as never;
      } else {
        partial[field] = maybeNumber(rawValue) as never;
      }
    });

    if (!partial.date || typeof partial.date !== "string") {
      invalid += 1;
      continue;
    }

    const merged = mergeEntry(byDate.get(partial.date), partial);
    const parsed = dailyEntrySchema.safeParse(merged);
    if (!parsed.success) {
      invalid += 1;
      continue;
    }
    byDate.set(parsed.data.date, parsed.data);
    imported += 1;
  }

  return {
    entries: Array.from(byDate.values()).sort((a, b) => b.date.localeCompare(a.date)),
    imported,
    invalid,
  };
}
