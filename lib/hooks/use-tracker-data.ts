"use client";

import { useEffect, useMemo, useState } from "react";
import { defaultSettings, type DailyEntry, type FoodEntry, type Settings } from "@/lib/types/models";
import { loadEntries, loadFoodEntries, loadSettings, saveEntries, saveFoodEntries, saveSettings } from "@/lib/storage/local-storage";
import { createEmptyEntry, mergeEntry } from "@/lib/utils/entry";
import { todayString } from "@/lib/utils/date";

export function useTrackerData() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [foodEntries, setFoodEntries] = useState<FoodEntry[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setEntries(loadEntries());
      setFoodEntries(loadFoodEntries());
      setSettings(loadSettings());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveEntries(entries);
  }, [entries, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveFoodEntries(foodEntries);
  }, [foodEntries, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
  }, [settings, hydrated]);

  const today = todayString();
  const foodsByDate = useMemo(() => {
    const grouped = new Map<string, FoodEntry[]>();
    for (const food of foodEntries) {
      const existing = grouped.get(food.date) ?? [];
      existing.push(food);
      grouped.set(food.date, existing);
    }
    return grouped;
  }, [foodEntries]);

  const derivedEntries = useMemo(() => {
    const dates = new Set<string>(entries.map((entry) => entry.date));
    for (const date of foodsByDate.keys()) dates.add(date);
    return Array.from(dates).map((date) => {
      const entry = entries.find((item) => item.date === date) ?? createEmptyEntry(date);
      const foods = foodsByDate.get(entry.date) ?? [];
      const calories = foods.reduce((sum, food) => sum + food.calories * food.quantity, 0);
      const proteinGrams = foods.reduce((sum, food) => sum + food.proteinGrams * food.quantity, 0);
      return {
        ...entry,
        calories,
        proteinGrams,
      };
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, foodsByDate]);

  const todayEntry = useMemo(
    () => derivedEntries.find((entry) => entry.date === today) ?? { ...createEmptyEntry(today), calories: 0, proteinGrams: 0 },
    [derivedEntries, today],
  );
  const todayFoods = useMemo(() => (foodsByDate.get(today) ?? []).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [foodsByDate, today]);
  const recentFoods = useMemo(() => {
    const seen = new Set<string>();
    return foodEntries.filter((food) => {
      const key = food.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
  }, [foodEntries]);

  function upsertEntry(partial: Partial<DailyEntry> & { date: string }) {
    setEntries((current) => {
      const existing = current.find((entry) => entry.date === partial.date);
      const merged = mergeEntry(existing, partial);
      const next = existing
        ? current.map((entry) => (entry.date === partial.date ? merged : entry))
        : [merged, ...current];
      return next.sort((a, b) => b.date.localeCompare(a.date));
    });
    setLastSavedAt(new Date().toISOString());
  }

  function updateToday(partial: Partial<DailyEntry>) {
    upsertEntry({ ...partial, date: today });
  }

  function clearDate(date: string) {
    setEntries((current) => current.filter((entry) => entry.date !== date));
    setFoodEntries((current) => current.filter((food) => food.date !== date));
    setLastSavedAt(new Date().toISOString());
  }

  function deleteEntry(date: string) {
    clearDate(date);
  }

  function upsertFoodEntry(food: FoodEntry) {
    setFoodEntries((current) => {
      const exists = current.some((item) => item.id === food.id);
      const next = exists ? current.map((item) => (item.id === food.id ? food : item)) : [food, ...current];
      return next.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
    setLastSavedAt(new Date().toISOString());
  }

  function deleteFoodEntry(id: string) {
    setFoodEntries((current) => current.filter((food) => food.id !== id));
    setLastSavedAt(new Date().toISOString());
  }

  return {
    entries: derivedEntries,
    rawEntries: entries,
    foodEntries,
    todayFoods,
    recentFoods,
    settings,
    hydrated,
    today,
    todayEntry,
    lastSavedAt,
    updateToday,
    upsertEntry,
    clearDate,
    deleteEntry,
    upsertFoodEntry,
    deleteFoodEntry,
    setSettings,
    setEntries,
    setFoodEntries,
  };
}
