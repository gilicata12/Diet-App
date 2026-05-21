"use client";

import { Heart, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { FoodEntry, FoodSearchResult, FoodServingOption } from "@/lib/types/models";
import { cn } from "@/lib/utils/cn";

export function FoodSearchSheet({
  open,
  query,
  onQueryChange,
  results,
  loading,
  error,
  recentFoods,
  favoriteFoods,
  onSelectFood,
  onToggleFavorite,
  onOpenCustom,
  onClose,
}: {
  open: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  results: FoodSearchResult[];
  loading: boolean;
  error: string;
  recentFoods: FoodSearchResult[];
  favoriteFoods: FoodSearchResult[];
  onSelectFood: (food: FoodSearchResult) => void;
  onToggleFavorite: (food: FoodSearchResult) => void;
  onOpenCustom: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  const showResults = query.trim().length > 0 ? results : [];
  const quickSection = query.trim() ? [] : [...favoriteFoods, ...recentFoods].slice(0, 10);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/35 p-0 sm:p-4">
      <div className="w-full rounded-t-[2rem] bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-[2rem]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Search foods</h3>
            <p className="mt-1 text-sm text-slate-500">USDA generic foods first. Branded lookup can come next.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-[var(--border)] px-4 py-2 text-sm font-medium">
            Close
          </button>
        </div>

        <label className="mt-5 flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--border)] bg-slate-50 px-4 focus-within:border-[var(--accent)] focus-within:bg-white">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search oatmeal, banana, rice..."
            className="w-full border-none bg-transparent text-base outline-none"
          />
        </label>

        <button
          type="button"
          onClick={onOpenCustom}
          className="mt-3 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm font-medium text-slate-700"
        >
          Add custom food instead
        </button>

        <div className="mt-4 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
          {loading ? <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Searching foods...</div> : null}
          {error ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

          {!query.trim() && quickSection.length ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-600">Favorites and recent foods</p>
              {quickSection.map((food) => (
                <FoodResultRow
                  key={`${food.source}-${food.sourceFoodId}`}
                  food={food}
                  favoriteFoods={favoriteFoods}
                  onSelectFood={onSelectFood}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          ) : null}

          {query.trim() && !loading && !error && !showResults.length ? (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No matches yet. Try a simpler food name.</div>
          ) : null}

          {showResults.map((food) => (
            <FoodResultRow
              key={`${food.source}-${food.sourceFoodId}`}
              food={food}
              favoriteFoods={favoriteFoods}
              onSelectFood={onSelectFood}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function FoodResultRow({
  food,
  favoriteFoods,
  onSelectFood,
  onToggleFavorite,
}: {
  food: FoodSearchResult;
  favoriteFoods: FoodSearchResult[];
  onSelectFood: (food: FoodSearchResult) => void;
  onToggleFavorite: (food: FoodSearchResult) => void;
}) {
  const isFavorite = favoriteFoods.some((item) => item.source === food.source && item.sourceFoodId === food.sourceFoodId);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={() => onSelectFood(food)} className="flex-1 text-left">
          <p className="text-base font-semibold text-slate-900">{food.name}</p>
          <p className="mt-1 text-sm text-slate-500">
            {food.calories} cal • {food.proteinGrams}g protein • {food.servingDescription}
          </p>
          {food.brandName ? <p className="mt-1 text-xs text-slate-400">{food.brandName}</p> : null}
        </button>
        <button
          type="button"
          onClick={() => onToggleFavorite(food)}
          className={cn("rounded-2xl border p-2", isFavorite ? "border-rose-200 bg-rose-50 text-rose-600" : "border-[var(--border)] text-slate-500")}
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>
      </div>
    </div>
  );
}

export function FoodServingSheet({
  open,
  food,
  onClose,
  onSave,
}: {
  open: boolean;
  food: FoodSearchResult | null;
  onClose: () => void;
  onSave: (entry: Omit<FoodEntry, "id" | "date" | "createdAt" | "updatedAt"> & { quantity: number; servingLabel: string; calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number; }) => void;
}) {
  const [selectedServingId, setSelectedServingId] = useState<string | null>(food?.servings[0]?.id ?? null);
  const [amount, setAmount] = useState(food?.servings[0]?.amount ?? 1);

  const selectedServing = useMemo<FoodServingOption | undefined>(
    () => food?.servings.find((serving) => serving.id === selectedServingId) ?? food?.servings[0],
    [food, selectedServingId],
  );

  if (!open || !food || !selectedServing) return null;

  const multiplier = amount / (selectedServing.amount || 1);
  const calories = Math.round(selectedServing.calories * multiplier);
  const protein = Number((selectedServing.proteinGrams * multiplier).toFixed(1));
  const carbs = Number((selectedServing.carbsGrams * multiplier).toFixed(1));
  const fat = Number((selectedServing.fatGrams * multiplier).toFixed(1));

  return (
    <div className="fixed inset-0 z-[61] flex items-end justify-center bg-slate-950/35 p-0 sm:p-4">
      <div className="w-full rounded-t-[2rem] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[2rem]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">{food.name}</h3>
            <p className="mt-1 text-sm text-slate-500">Pick a serving and quantity.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-[var(--border)] px-4 py-2 text-sm font-medium">
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <div className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">Serving</span>
            <div className="flex flex-wrap gap-2">
              {food.servings.map((serving) => (
                <button
                  key={serving.id}
                  type="button"
                  onClick={() => {
                    setSelectedServingId(serving.id);
                    setAmount(serving.amount);
                  }}
                  className={cn(
                    "min-h-11 rounded-full border px-4 py-2 text-sm",
                    selectedServing.id === serving.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-white text-slate-600",
                  )}
                >
                  {serving.label}
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">Amount</span>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <input
                inputMode="decimal"
                type="number"
                min="0.1"
                step={selectedServing.unit === "tbsp" ? "0.5" : "0.25"}
                value={amount}
                onChange={(event) => setAmount(event.target.value === "" ? selectedServing.amount : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base text-slate-900 outline-none transition [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <div className="flex min-h-14 items-center rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-sm font-medium text-slate-600">
                {selectedServing.unit}
              </div>
            </div>
            {selectedServing.grams ? (
              <p className="text-xs text-slate-500">
                About {Math.round(selectedServing.grams * multiplier)} g total
              </p>
            ) : null}
          </label>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4">
            <div>
              <p className="text-sm text-slate-500">Calories</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{calories}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Protein</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{protein}g</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSave({
                source: food.source,
                sourceFoodId: food.sourceFoodId,
                name: food.name,
                servingLabel: selectedServing.label,
                quantity: Number(multiplier.toFixed(2)),
                calories: selectedServing.calories,
                proteinGrams: selectedServing.proteinGrams,
                carbsGrams: selectedServing.carbsGrams,
                fatGrams: selectedServing.fatGrams,
              })
            }
            className="min-h-12 rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white"
          >
            Save food
          </button>
        </div>
      </div>
    </div>
  );
}

export function CustomFoodSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (entry: Omit<FoodEntry, "id" | "date" | "createdAt" | "updatedAt"> & { quantity: number; servingLabel: string; calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number; }) => void;
}) {
  const [name, setName] = useState("");
  const [servingLabel, setServingLabel] = useState("1 serving");
  const [quantity, setQuantity] = useState(1);
  const [calories, setCalories] = useState<number | "">("");
  const [protein, setProtein] = useState<number | "">("");
  const [carbs, setCarbs] = useState<number | "">("");
  const [fat, setFat] = useState<number | "">("");

  if (!open) return null;

  const valid = name.trim().length > 0 && calories !== "";

  return (
    <div className="fixed inset-0 z-[62] flex items-end justify-center bg-slate-950/35 p-0 sm:p-4">
      <div className="w-full rounded-t-[2rem] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[2rem]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Custom food</h3>
            <p className="mt-1 text-sm text-slate-500">Use this when you already know the calories.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-[var(--border)] px-4 py-2 text-sm font-medium">
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">Food name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Homemade chili"
              className="min-h-14 rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none focus:border-[var(--accent)] focus:bg-white"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Serving label</span>
              <input
                value={servingLabel}
                onChange={(event) => setServingLabel(event.target.value)}
                placeholder="1 bowl"
                className="min-h-14 rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none focus:border-[var(--accent)] focus:bg-white"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Quantity</span>
              <input
                inputMode="decimal"
                type="number"
                min="0.5"
                step="0.5"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value === "" ? 1 : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Calories</span>
              <input
                inputMode="numeric"
                type="number"
                value={calories}
                onChange={(event) => setCalories(event.target.value === "" ? "" : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Protein (g)</span>
              <input
                inputMode="decimal"
                type="number"
                value={protein}
                onChange={(event) => setProtein(event.target.value === "" ? "" : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Carbs (g)</span>
              <input
                inputMode="decimal"
                type="number"
                value={carbs}
                onChange={(event) => setCarbs(event.target.value === "" ? "" : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Fat (g)</span>
              <input
                inputMode="decimal"
                type="number"
                value={fat}
                onChange={(event) => setFat(event.target.value === "" ? "" : Number(event.target.value))}
                className="min-h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-slate-50 px-4 text-base outline-none [appearance:textfield] focus:border-[var(--accent)] focus:bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={!valid}
            onClick={() =>
              onSave({
                source: "custom",
                sourceFoodId: `custom-${name.trim().toLowerCase().replaceAll(/\s+/g, "-")}`,
                name: name.trim(),
                servingLabel: servingLabel.trim() || "1 serving",
                quantity,
                calories: Number(calories || 0),
                proteinGrams: Number(protein || 0),
                carbsGrams: Number(carbs || 0),
                fatGrams: Number(fat || 0),
              })
            }
            className="min-h-12 rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white disabled:opacity-50"
          >
            Save custom food
          </button>
        </div>
      </div>
    </div>
  );
}
