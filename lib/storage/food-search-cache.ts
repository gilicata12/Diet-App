"use client";

import type { FoodSearchResult } from "@/lib/types/models";

const SEARCH_CACHE_KEY = "daily-health-tracker.food-search-cache.v1";
const RECENT_SELECTED_KEY = "daily-health-tracker.food-selected-recent.v1";
const FAVORITES_KEY = "daily-health-tracker.food-favorites.v1";

type SearchCacheRecord = Record<string, FoodSearchResult[]>;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getCachedFoodSearch(query: string) {
  const cache = readJson<SearchCacheRecord>(SEARCH_CACHE_KEY, {});
  return cache[query.trim().toLowerCase()] ?? null;
}

export function setCachedFoodSearch(query: string, results: FoodSearchResult[]) {
  const cache = readJson<SearchCacheRecord>(SEARCH_CACHE_KEY, {});
  cache[query.trim().toLowerCase()] = results.slice(0, 12);
  writeJson(SEARCH_CACHE_KEY, cache);
}

export function getRecentSelectedFoods() {
  return readJson<FoodSearchResult[]>(RECENT_SELECTED_KEY, []);
}

export function pushRecentSelectedFood(food: FoodSearchResult) {
  const current = getRecentSelectedFoods().filter((item) => !(item.source === food.source && item.sourceFoodId === food.sourceFoodId));
  writeJson(RECENT_SELECTED_KEY, [food, ...current].slice(0, 10));
}

export function getFavoriteFoods() {
  return readJson<FoodSearchResult[]>(FAVORITES_KEY, []);
}

export function toggleFavoriteFood(food: FoodSearchResult) {
  const current = getFavoriteFoods();
  const exists = current.some((item) => item.source === food.source && item.sourceFoodId === food.sourceFoodId);
  const next = exists
    ? current.filter((item) => !(item.source === food.source && item.sourceFoodId === food.sourceFoodId))
    : [food, ...current].slice(0, 30);
  writeJson(FAVORITES_KEY, next);
  return next;
}
