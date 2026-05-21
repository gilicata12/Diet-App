import { dailyEntrySchema, defaultSettings, foodEntrySchema, settingsSchema, type DailyEntry, type FoodEntry, type Settings } from "@/lib/types/models";
import { STORAGE_KEYS } from "@/lib/utils/constants";
import { buildSampleEntries, buildSampleFoodEntries } from "@/lib/storage/sample-data";

function safeParse<T>(value: string | null, fallback: T, parser: (data: unknown) => T): T {
  if (!value) return fallback;
  try {
    const raw = JSON.parse(value);
    return parser(raw);
  } catch {
    return fallback;
  }
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadEntries(): DailyEntry[] {
  if (!canUseStorage()) return [];

  // Dev: always hydrate from generated sample so charts can be tested without clearing storage.
  if (process.env.NODE_ENV === "development") {
    const sample = buildSampleEntries().sort((a, b) => b.date.localeCompare(a.date));
    saveEntries(sample);
    saveFoodEntries(buildSampleFoodEntries());
    return sample;
  }

  const entries = safeParse(window.localStorage.getItem(STORAGE_KEYS.entries), [], (raw) =>
    Array.isArray(raw)
      ? raw
          .map((item) => dailyEntrySchema.safeParse(item))
          .filter((result) => result.success)
          .map((result) => result.data)
      : [],
  );

  if (entries.length > 0) {
    return entries.sort((a, b) => b.date.localeCompare(a.date));
  }

  return [];
}

export function saveEntries(entries: DailyEntry[]) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
}

export function loadFoodEntries(): FoodEntry[] {
  if (!canUseStorage()) return [];
  return safeParse(window.localStorage.getItem(STORAGE_KEYS.foods), [], (raw) =>
    Array.isArray(raw)
      ? raw
          .map((item) => foodEntrySchema.safeParse(item))
          .filter((result) => result.success)
          .map((result) => result.data)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [],
  );
}

export function saveFoodEntries(entries: FoodEntry[]) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.foods, JSON.stringify(entries));
}

export function loadSettings(): Settings {
  if (!canUseStorage()) return defaultSettings;
  return safeParse(window.localStorage.getItem(STORAGE_KEYS.settings), defaultSettings, (raw) => {
    const parsed = settingsSchema.safeParse(raw);
    return parsed.success ? parsed.data : defaultSettings;
  });
}

export function saveSettings(settings: Settings) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}
