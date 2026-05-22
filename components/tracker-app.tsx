"use client";

import { formatDistanceToNowStrict } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, CopyPlus, Pencil, Plus, Search, Settings2, Trash2 } from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { BottomNav } from "@/components/ui/bottom-nav";
import { CardSection } from "@/components/ui/card-section";
import { ChipSelector } from "@/components/ui/chip-selector";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CSVImportExport } from "@/components/ui/csv-import-export";
import { EmptyState } from "@/components/ui/empty-state";
import { CustomFoodSheet, FoodSearchSheet, FoodServingSheet } from "@/components/ui/food-log-sheet";
import { GoalProgressCard } from "@/components/ui/goal-progress-card";
import { HistoryRow } from "@/components/ui/history-row";
import { InsightCard } from "@/components/ui/insight-card";
import { NumericInputRow } from "@/components/ui/numeric-input-row";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsPanel } from "@/components/ui/settings-panel";
import { StatCard } from "@/components/ui/stat-card";
import { ToggleRow } from "@/components/ui/toggle-row";
import { useTrackerData } from "@/lib/hooks/use-tracker-data";
import {
  getBloodPressureSeries,
  getBloodPressureSummary,
  getGlp1Insights,
  getInsightMessages,
  getRollingWeightData,
  getSymptomFrequencySummary,
  getTriggerCorrelation,
  getWeeklyAverages,
  getWeightTrend,
} from "@/lib/analytics";
import { bowelIssueTypes, daysOfWeek, glp1InjectionSites, stomachSymptomLevels, workoutTypes, type AppTab, type DailyEntry, type DayOfWeek, type FoodEntry, type FoodSearchResult, type Glp1MedicationKey } from "@/lib/types/models";
import { frequencyLabel, glp1MedicationCatalog, glp1MedicationKeys } from "@/lib/utils/glp1-medications";
import { getYesterday, prettyDate, shortDate } from "@/lib/utils/date";
import { getEntryCompletion, isSymptomDay } from "@/lib/utils/entry";
import { getCachedFoodSearch, getFavoriteFoods, getRecentSelectedFoods, pushRecentSelectedFood, setCachedFoodSearch, toggleFavoriteFood } from "@/lib/storage/food-search-cache";
import { searchUsdaFoods } from "@/lib/services/food/usda";
import { formatISO, getDay } from "date-fns";

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow)]">
      <h3 className="mb-4 text-sm font-semibold text-slate-700">{title}</h3>
      <div className="h-56">{children}</div>
    </div>
  );
}

function savedLabel(lastSavedAt: string | null) {
  if (!lastSavedAt) return "Not saved yet";
  return `Last updated ${formatDistanceToNowStrict(new Date(lastSavedAt), { addSuffix: true })}`;
}

function inferServingMeta(servingLabel: string) {
  if (servingLabel === "100 g") {
    return { unit: "g", amount: 100 };
  }
  if (servingLabel === "1 oz") {
    return { unit: "oz", amount: 1 };
  }
  if (servingLabel === "1 tbsp") {
    return { unit: "tbsp", amount: 1 };
  }
  return { unit: "serving", amount: 1 };
}

export function TrackerApp() {
  const {
    entries,
    rawEntries,
    foodEntries,
    recentFoods,
    settings,
    hydrated,
    today,
    todayEntry,
    lastSavedAt,
    updateToday,
    clearDate,
    deleteEntry,
    upsertFoodEntry,
    deleteFoodEntry,
    setSettings,
    setEntries,
    upsertEntry,
  } = useTrackerData();
  const [activeTab, setActiveTab] = useState<AppTab>("log");
  const [confirmClear, setConfirmClear] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DailyEntry | null>(null);
  const [foodSheetOpen, setFoodSheetOpen] = useState(false);
  const [foodSheetDate, setFoodSheetDate] = useState(today);
  const [editingFood, setEditingFood] = useState<FoodEntry | null>(null);
  const [foodSearchQuery, setFoodSearchQuery] = useState("");
  const [foodSearchResults, setFoodSearchResults] = useState<FoodSearchResult[]>([]);
  const [foodSearchLoading, setFoodSearchLoading] = useState(false);
  const [foodSearchError, setFoodSearchError] = useState("");
  const [selectedSearchFood, setSelectedSearchFood] = useState<FoodSearchResult | null>(null);
  const [customFoodOpen, setCustomFoodOpen] = useState(false);
  const [favoriteFoods, setFavoriteFoods] = useState<FoodSearchResult[]>([]);
  const [recentSelectedFoods, setRecentSelectedFoods] = useState<FoodSearchResult[]>([]);
  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState<"all" | "symptom" | "dairy" | "egg" | "workout">("all");
  const [showSettings, setShowSettings] = useState(false);

  const completion = getEntryCompletion(todayEntry);
  const weekly = getWeeklyAverages(entries);
  const weightTrend = getWeightTrend(entries);
  const insights = getInsightMessages(entries, settings);
  const correlation = getTriggerCorrelation(entries);
  const symptomSummary = getSymptomFrequencySummary(entries);
  const bloodPressureSummary = getBloodPressureSummary(entries);
  const glp1Insights = getGlp1Insights(entries, settings.glp1InjectionDay ?? null);
  const rollingWeight = getRollingWeightData(entries).map((item) => ({
    ...item,
    label: shortDate(item.date),
  }));
  const bloodPressureSeries = getBloodPressureSeries(entries).map((item) => ({
    ...item,
    label: shortDate(item.date),
  }));

  const dashboardSeries = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      date: shortDate(entry.date),
      weight: entry.morningWeight,
      protein: entry.proteinGrams,
      steps: entry.steps,
      symptoms:
        entry.stomachSymptoms === "severe"
          ? 3
          : entry.stomachSymptoms === "moderate"
            ? 2
            : entry.stomachSymptoms === "mild"
              ? 1
              : entry.bowelIssues !== "none"
                ? 1
                : 0,
    }));

  const filteredHistory = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        entry.date.includes(search) || entry.notes.toLowerCase().includes(search.toLowerCase());
      const matchesFilter =
        historyFilter === "all"
          ? true
          : historyFilter === "symptom"
            ? isSymptomDay(entry)
            : historyFilter === "dairy"
              ? entry.dairyConsumed
              : historyFilter === "egg"
                ? entry.eggsConsumed
                : entry.workoutCompleted;
      return matchesSearch && matchesFilter;
    });
  }, [entries, historyFilter, search]);

  useEffect(() => {
    if (!hydrated) return;
    setFavoriteFoods(getFavoriteFoods());
    setRecentSelectedFoods(getRecentSelectedFoods());
  }, [hydrated]);

  function copyYesterday() {
    const yesterday = rawEntries.find((entry) => entry.date === getYesterday(today));
    if (!yesterday) return;
    const { id, createdAt, updatedAt, ...copyable } = yesterday;
    updateToday(copyable);
  }

  async function handleFoodSearch(query: string) {
    setFoodSearchQuery(query);
    if (!query.trim()) {
      setFoodSearchResults([]);
      setFoodSearchError("");
      return;
    }

    const cached = getCachedFoodSearch(query);
    if (cached) {
      setFoodSearchResults(cached);
      setFoodSearchError("");
      return;
    }

    try {
      setFoodSearchLoading(true);
      setFoodSearchError("");
      const results = await searchUsdaFoods(query);
      setFoodSearchResults(results);
      setCachedFoodSearch(query, results);
    } catch (error) {
      setFoodSearchError(error instanceof Error ? error.message : "Search failed");
    } finally {
      setFoodSearchLoading(false);
    }
  }

  function openFoodSheet(date: string, food?: FoodEntry) {
    setFoodSheetDate(date);
    if (food) {
      const servingMeta = inferServingMeta(food.servingLabel);
      setEditingFood(food);
      setSelectedSearchFood({
        source: food.source,
        sourceFoodId: food.sourceFoodId,
        name: food.name,
        servingDescription: food.servingLabel,
        calories: food.calories,
        proteinGrams: food.proteinGrams,
        carbsGrams: food.carbsGrams,
        fatGrams: food.fatGrams,
        servings: [
          {
            id: `${food.sourceFoodId}-${food.servingLabel}`,
            label: food.servingLabel,
            unit: servingMeta.unit,
            amount: servingMeta.amount,
            calories: food.calories,
            proteinGrams: food.proteinGrams,
            carbsGrams: food.carbsGrams,
            fatGrams: food.fatGrams,
            isDefault: true,
          },
        ],
      });
      return;
    }
    setEditingFood(null);
    setFoodSheetOpen(true);
  }

  function saveFood(date: string, draft: Omit<FoodEntry, "id" | "date" | "createdAt" | "updatedAt"> & { quantity: number; servingLabel: string; calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number; }) {
    const now = formatISO(new Date());
    upsertEntry({ date });
    upsertFoodEntry({
      id: editingFood?.id ?? `food-${date}-${crypto.randomUUID()}`,
      date,
      createdAt: editingFood?.createdAt ?? now,
      updatedAt: now,
      ...draft,
    });
    setFoodSheetOpen(false);
    setEditingFood(null);
    setSelectedSearchFood(null);
    setCustomFoodOpen(false);
  }

  function renderFoodLogSection(date: string, foods: FoodEntry[], calories?: number, proteinGrams?: number) {
    const dateRecentFoods = recentFoods.filter((food) => food.date !== date).slice(0, 8);
    return (
      <CardSection title="Food Log" helper="Calories and protein update automatically from foods you add.">
        <div className="grid gap-4">
          <div className="rounded-2xl border border-[var(--border)] bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <Search className="h-4 w-4 text-slate-400" />
              <button type="button" onClick={() => openFoodSheet(date)} className="flex-1 text-left text-sm text-slate-500">
                Food Search
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Today&apos;s calories</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{Math.round(calories ?? 0)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Today&apos;s protein</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{Math.round(proteinGrams ?? 0)}g</p>
            </div>
            <div className="rounded-2xl bg-[var(--accent-soft)] p-4">
              <p className="text-sm text-slate-500">Target progress</p>
              <p className="mt-2 text-sm font-medium text-slate-800">
                {Math.round(((calories ?? 0) / settings.calorieTarget) * 100) || 0}% calories • {Math.round(((proteinGrams ?? 0) / settings.proteinTarget) * 100) || 0}% protein
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openFoodSheet(date)}
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white"
          >
            <Plus className="h-4 w-4" />
            Search and add food
          </button>

          {foods.length ? (
            <div className="grid gap-3">
              {foods.map((food) => (
                <div key={food.id} className="rounded-2xl border border-[var(--border)] bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        saveFood(date, {
                          source: food.source,
                          sourceFoodId: food.sourceFoodId,
                          name: food.name,
                          servingLabel: food.servingLabel,
                          quantity: food.quantity,
                          calories: food.calories,
                          proteinGrams: food.proteinGrams,
                          carbsGrams: food.carbsGrams,
                          fatGrams: food.fatGrams,
                        })
                      }
                      className="text-left"
                    >
                      <p className="text-base font-semibold text-slate-900">{food.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {Math.round(food.calories * food.quantity)} cal • {Number((food.proteinGrams * food.quantity).toFixed(1))}g protein • {food.quantity} x {food.servingLabel}
                      </p>
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          saveFood(date, {
                            source: food.source,
                            sourceFoodId: food.sourceFoodId,
                            name: food.name,
                            servingLabel: food.servingLabel,
                            quantity: food.quantity,
                            calories: food.calories,
                            proteinGrams: food.proteinGrams,
                            carbsGrams: food.carbsGrams,
                            fatGrams: food.fatGrams,
                          })
                        }
                        className="rounded-2xl border border-[var(--border)] p-2 text-slate-600"
                      >
                        <CopyPlus className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => openFoodSheet(date, food)} className="rounded-2xl border border-[var(--border)] p-2 text-slate-600">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => deleteFoodEntry(food.id)} className="rounded-2xl border border-red-200 p-2 text-[var(--danger)]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-slate-50 p-5 text-sm text-slate-500">
              No foods logged yet today.
            </div>
          )}

          {dateRecentFoods.length ? (
            <div className="grid gap-2">
              <p className="text-sm font-medium text-slate-600">Recent foods</p>
              <div className="flex flex-wrap gap-2">
                {dateRecentFoods.map((food) => (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() =>
                      saveFood(date, {
                        source: food.source,
                        sourceFoodId: food.sourceFoodId,
                        name: food.name,
                        servingLabel: food.servingLabel,
                        quantity: food.quantity,
                        calories: food.calories,
                        proteinGrams: food.proteinGrams,
                        carbsGrams: food.carbsGrams,
                        fatGrams: food.fatGrams,
                      })
                    }
                    className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm text-slate-700"
                  >
                    {food.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </CardSection>
    );
  }

  function renderLogScreen(entry: DailyEntry, onChange: (partial: Partial<DailyEntry>) => void) {
    const foodsForDate = foodEntries
      .filter((food) => food.date === entry.date)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return (
      <div className="grid gap-4">
        <PageHeader
          title="Daily Health Tracker"
          subtitle="Quick daily check-in"
          right={
            <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3 shadow-[var(--shadow)]">
              <p className="text-sm text-slate-500">{prettyDate(entry.date)}</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Today&apos;s progress {completion.percent}%</p>
            </div>
          }
        />

        {renderFoodLogSection(entry.date, foodsForDate, entry.calories, entry.proteinGrams)}

        <CardSection title="Body" helper="A quick baseline for the day.">
          <div className="grid gap-4 sm:grid-cols-3">
            <NumericInputRow id="weight" label="Morning weight" value={entry.morningWeight} suffix="lb" step={0.1} onChange={(value) => onChange({ morningWeight: value })} />
            <NumericInputRow id="sleep" label="Sleep hours" value={entry.sleepHours} suffix="hrs" step={0.1} onChange={(value) => onChange({ sleepHours: value })} />
            <NumericInputRow id="water" label="Water intake" value={entry.waterIntake} suffix="L" step={0.1} onChange={(value) => onChange({ waterIntake: value })} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <NumericInputRow
              id="bp-systolic"
              label="Blood pressure systolic"
              value={entry.bloodPressureSystolic}
              suffix="mmHg"
              onChange={(value) => onChange({ bloodPressureSystolic: value })}
            />
            <NumericInputRow
              id="bp-diastolic"
              label="Blood pressure diastolic"
              value={entry.bloodPressureDiastolic}
              suffix="mmHg"
              onChange={(value) => onChange({ bloodPressureDiastolic: value })}
            />
          </div>
        </CardSection>

        <CardSection title="Nutrition" helper="Use these switches for symptom context, even if calories come from foods.">
          <div className="grid gap-4 sm:grid-cols-2">
            <ToggleRow label="Dairy consumed" value={entry.dairyConsumed} onChange={(value) => onChange({ dairyConsumed: value })} />
            <ToggleRow label="Eggs consumed" value={entry.eggsConsumed} onChange={(value) => onChange({ eggsConsumed: value })} />
          </div>
        </CardSection>

        <CardSection title="Activity" helper="Movement and training in a couple of taps.">
          <div className="grid gap-4">
            <NumericInputRow id="steps" label="Steps" value={entry.steps} onChange={(value) => onChange({ steps: value })} />
            <ToggleRow
              label="Workout completed"
              value={entry.workoutCompleted}
              onChange={(value) => onChange({ workoutCompleted: value, workoutType: value ? entry.workoutType === "none" ? "walk" : entry.workoutType : "none" })}
            />
            {entry.workoutCompleted ? (
              <div className="grid gap-2">
                <span className="text-sm font-medium text-slate-600">Workout type</span>
                <ChipSelector
                  value={entry.workoutType}
                  options={workoutTypes.filter((item) => item !== "none").map((value) => ({ label: value, value }))}
                  onChange={(value) => onChange({ workoutType: value })}
                />
              </div>
            ) : null}
          </div>
        </CardSection>

        <CardSection title="Symptoms" helper="Track symptoms without overthinking them.">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Stomach symptoms</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stomachSymptomLevels.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ stomachSymptoms: value })}
                    className={`min-h-11 rounded-2xl border px-3 py-2 text-sm font-medium ${
                      entry.stomachSymptoms === value
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-white text-slate-600"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Bowel issues</span>
              <ChipSelector
                value={entry.bowelIssues}
                options={bowelIssueTypes.map((value) => ({ label: value, value }))}
                onChange={(value) => onChange({ bowelIssues: value })}
              />
            </div>
          </div>
        </CardSection>

        <CardSection title="GLP-1 Medication" helper="Log your weekly dose and rotate injection sites.">
          <div className="grid gap-4">
            {/* Scheduled-day reminder banner */}
            {(() => {
              const scheduledDay = settings.glp1InjectionDay as DayOfWeek | null;
              if (!scheduledDay) return null;
              const todayDow = daysOfWeek[getDay(new Date())];
              if (todayDow !== scheduledDay) return null;
              const alreadyLogged = typeof entry.glp1Dose === "number";
              return (
                <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium ${
                  alreadyLogged
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border border-amber-200 bg-amber-50 text-amber-700"
                }`}>
                  {alreadyLogged ? "Injection logged for today ✓" : `Today is your scheduled ${scheduledDay} injection day`}
                </div>
              );
            })()}

            {/* Brand selector */}
            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Medication</span>
              <ChipSelector
                value={(entry.glp1Brand ?? "none") as Glp1MedicationKey}
                options={glp1MedicationKeys.filter((k) => k !== "none").map((k) => ({
                  label: glp1MedicationCatalog[k].brand,
                  value: k,
                }))}
                onChange={(value) => onChange({ glp1Brand: value })}
              />
            </div>

            {/* Medication meta when a brand is selected */}
            {entry.glp1Brand && entry.glp1Brand !== "none" ? (
              <p className="text-xs text-slate-500">
                {glp1MedicationCatalog[entry.glp1Brand as Glp1MedicationKey].drug
                  ? `${glp1MedicationCatalog[entry.glp1Brand as Glp1MedicationKey].drug} · `
                  : ""}
                {frequencyLabel[glp1MedicationCatalog[entry.glp1Brand as Glp1MedicationKey].frequency]}
              </p>
            ) : null}

            {/* Dose — preset chips when brand has defined steps, otherwise free numeric */}
            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Dose (mg)</span>
              {entry.glp1Brand && entry.glp1Brand !== "none" && glp1MedicationCatalog[entry.glp1Brand as Glp1MedicationKey].doses.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {glp1MedicationCatalog[entry.glp1Brand as Glp1MedicationKey].doses.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onChange({ glp1Dose: entry.glp1Dose === d ? undefined : d })}
                      className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        entry.glp1Dose === d
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {d} mg
                    </button>
                  ))}
                </div>
              ) : (
                <NumericInputRow
                  id="glp1-dose"
                  label=""
                  value={entry.glp1Dose}
                  suffix="mg"
                  step={0.25}
                  onChange={(value) => onChange({ glp1Dose: value })}
                />
              )}
            </div>

            {/* Injection site */}
            <div className="grid gap-2">
              <span className="text-sm font-medium text-slate-600">Injection site</span>
              <ChipSelector
                value={entry.glp1InjectionSite}
                options={[
                  { label: "Stomach Left", value: "left-stomach" },
                  { label: "Stomach Right", value: "right-stomach" },
                  { label: "Thigh Left", value: "left-thigh" },
                  { label: "Thigh Right", value: "right-thigh" },
                ]}
                onChange={(value) => onChange({ glp1InjectionSite: entry.glp1InjectionSite === value ? "none" : value })}
              />
            </div>
          </div>
        </CardSection>

        <CardSection title="Notes" helper="Optional, short, and practical.">
          <label htmlFor="notes" className="grid gap-2">
            <span className="text-sm font-medium text-slate-600">Daily note</span>
            <textarea
              id="notes"
              rows={4}
              value={entry.notes}
              onChange={(event) => onChange({ notes: event.target.value })}
              placeholder="Anything worth remembering?"
              className="w-full rounded-2xl border border-[var(--border)] bg-slate-50 px-4 py-3 outline-none focus:border-[var(--accent)] focus:bg-white"
            />
          </label>
        </CardSection>

        <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">{completion.done ? "Done for today" : "Keep going"}</p>
              <p className="mt-1 text-sm text-slate-500">{savedLabel(lastSavedAt)}</p>
            </div>
            {completion.done ? <CheckCircle2 className="h-6 w-6 text-[var(--accent)]" /> : null}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={copyYesterday} className="min-h-12 rounded-2xl border border-[var(--border)] px-4 py-3 font-medium text-slate-700">
              Copy yesterday
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-12 rounded-2xl border border-red-200 px-4 py-3 font-medium text-[var(--danger)]"
            >
              Clear today
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppShell bottomNav={<BottomNav activeTab={activeTab} onChange={setActiveTab} />}>
      {!hydrated ? (
        <EmptyState title="Loading your tracker" body="Preparing your local data and daily view." />
      ) : (
        <div className="grid gap-6">
          <div className="hidden md:flex md:justify-center">
            <div className="inline-flex rounded-full border border-[var(--border)] bg-white p-1 shadow-[var(--shadow)]">
              {(["log", "dashboard", "history"] as AppTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-5 py-2 text-sm font-medium capitalize ${
                    activeTab === tab ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-slate-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "log" ? renderLogScreen(todayEntry, updateToday) : null}

          {activeTab === "dashboard" ? (
            <div className="grid gap-5">
              <PageHeader
                title="Dashboard"
                subtitle="Weekly trends and symptom awareness"
                right={
                  <button
                    type="button"
                    onClick={() => setShowSettings((current) => !current)}
                    className="flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-white px-4 py-2 text-sm font-medium shadow-[var(--shadow)]"
                  >
                    <Settings2 className="h-4 w-4" />
                    Settings
                  </button>
                }
              />

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Current weight" value={entries[0]?.morningWeight ? `${entries[0].morningWeight.toFixed(1)} lb` : "—"} />
                <StatCard label="7-day average weight" value={weekly.avgWeight ? `${weekly.avgWeight.toFixed(1)} lb` : "—"} />
                <StatCard label="7-day weight change" value={`${weightTrend.change > 0 ? "+" : ""}${weightTrend.change.toFixed(1)} lb`} helper={weightTrend.label} />
                <StatCard label="Workouts this week" value={String(weekly.workoutsThisWeek)} />
                <StatCard label="Average calories" value={weekly.avgCalories ? `${Math.round(weekly.avgCalories)}` : "—"} helper="Last 7 days" />
                <StatCard label="Average protein" value={weekly.avgProtein ? `${Math.round(weekly.avgProtein)} g` : "—"} helper="Last 7 days" />
                <StatCard label="Average steps" value={weekly.avgSteps ? `${Math.round(weekly.avgSteps)}` : "—"} helper="Last 7 days" />
                <StatCard label="Symptoms summary" value={`${symptomSummary.symptomDays} days`} helper={`Average severity ${symptomSummary.averageSeverity}`} />
                <StatCard
                  label="Latest blood pressure"
                  value={
                    bloodPressureSummary.latestSystolic && bloodPressureSummary.latestDiastolic
                      ? `${Math.round(bloodPressureSummary.latestSystolic)}/${Math.round(bloodPressureSummary.latestDiastolic)}`
                      : "—"
                  }
                  helper="Most recent reading"
                />
                <StatCard
                  label="7-day blood pressure"
                  value={
                    bloodPressureSummary.avgSystolic && bloodPressureSummary.avgDiastolic
                      ? `${Math.round(bloodPressureSummary.avgSystolic)}/${Math.round(bloodPressureSummary.avgDiastolic)}`
                      : "—"
                  }
                  helper={`${bloodPressureSummary.readingsThisWeek} readings this week`}
                />
              </div>

              {showSettings ? <SettingsPanel settings={settings} onChange={setSettings} /> : null}

              <div className="grid gap-4 md:grid-cols-3">
                <GoalProgressCard label="Calories vs target" value={todayEntry.calories} target={settings.calorieTarget} unit="cal" />
                <GoalProgressCard label="Protein vs target" value={todayEntry.proteinGrams} target={settings.proteinTarget} unit="g" />
                <GoalProgressCard label="Steps vs target" value={todayEntry.steps} target={settings.stepTarget} unit="steps" />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Daily weight">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dashboardSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" />
                      <YAxis domain={["dataMin - 1", "dataMax + 1"]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="weight" stroke="#355f4a" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="7-day rolling average weight">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={rollingWeight}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" />
                      <YAxis domain={["dataMin - 1", "dataMax + 1"]} />
                      <Tooltip />
                      <Area type="monotone" dataKey="rollingWeight" stroke="#355f4a" fill="#dbe9df" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Protein trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dashboardSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="protein" stroke="#d88c58" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Steps trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dashboardSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="steps" stroke="#6b7c8f" fill="#e8edf2" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Symptom severity over time">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dashboardSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 3]} ticks={[0, 1, 2, 3]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="symptoms" stroke="#a84a4a" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Blood pressure trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={bloodPressureSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="systolic" stroke="#355f4a" strokeWidth={3} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="diastolic" stroke="#d88c58" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <CardSection title="Blood pressure report" helper="A quick summary of your recent readings.">
                <div className="grid gap-4 sm:grid-cols-3">
                  <StatCard
                    label="Latest reading"
                    value={
                      bloodPressureSummary.latestSystolic && bloodPressureSummary.latestDiastolic
                        ? `${Math.round(bloodPressureSummary.latestSystolic)}/${Math.round(bloodPressureSummary.latestDiastolic)}`
                        : "—"
                    }
                  />
                  <StatCard
                    label="7-day average"
                    value={
                      bloodPressureSummary.avgSystolic && bloodPressureSummary.avgDiastolic
                        ? `${Math.round(bloodPressureSummary.avgSystolic)}/${Math.round(bloodPressureSummary.avgDiastolic)}`
                        : "—"
                    }
                  />
                  <StatCard label="Readings this week" value={String(bloodPressureSummary.readingsThisWeek)} />
                </div>
              </CardSection>

              <CardSection title="GLP-1 summary" helper="Injection history, schedule adherence, and post-dose symptom overlap.">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    label="Last injection"
                    value={glp1Insights.lastInjectionDate ?? "—"}
                    helper={[glp1Insights.lastBrand && glp1Insights.lastBrand !== "none" ? glp1MedicationCatalog[glp1Insights.lastBrand as Glp1MedicationKey]?.brand : null, glp1Insights.lastDose ? `${glp1Insights.lastDose} mg` : null].filter(Boolean).join(" · ") || undefined}
                  />
                  <StatCard
                    label="Days since last dose"
                    value={glp1Insights.daysSinceLast !== null ? String(glp1Insights.daysSinceLast) : "—"}
                    helper={glp1Insights.daysSinceLast !== null && glp1Insights.daysSinceLast >= 7 ? "Dose may be due" : undefined}
                  />
                  <StatCard
                    label="Injection day"
                    value={settings.glp1InjectionDay ? settings.glp1InjectionDay.charAt(0).toUpperCase() + settings.glp1InjectionDay.slice(1) : "Not set"}
                    helper={glp1Insights.scheduleAdherence !== null ? `${glp1Insights.scheduleAdherence}% adherence (${glp1Insights.scheduledWeeksChecked} wks)` : "Set in Settings"}
                  />
                  <StatCard
                    label="Total doses logged"
                    value={String(glp1Insights.totalDoses)}
                  />
                  <StatCard
                    label="Symptom overlap rate"
                    value={glp1Insights.totalDoses > 0 ? `${glp1Insights.symptomOverlapRate}%` : "—"}
                    helper="Days with symptoms on or after injection"
                  />
                </div>
                {glp1Insights.recentSites.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-slate-600">Recent injection sites</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {glp1Insights.recentSites.map((s) => s.replace("-", " ")).join(" → ")}
                    </p>
                  </div>
                ) : null}
              </CardSection>

              <CardSection title="Weekly insights" helper="Simple patterns, phrased conservatively.">
                <div className="grid gap-3 md:grid-cols-2">
                  {insights.map((message) => (
                    <InsightCard key={message}>{message}</InsightCard>
                  ))}
                </div>
              </CardSection>

              <CardSection title="Trigger correlation summary" helper="Overlap is not proof, but it can help spot patterns.">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <StatCard label="Symptom days" value={String(correlation.symptomDays)} />
                  <StatCard label="Dairy days" value={String(correlation.dairyDays)} />
                  <StatCard label="Egg days" value={String(correlation.eggDays)} />
                  <StatCard label="Symptom days with dairy" value={String(correlation.symptomDaysWithDairy)} />
                  <StatCard label="Symptom days with eggs" value={String(correlation.symptomDaysWithEggs)} />
                  <StatCard
                    label="Overlap rates"
                    value={`${Math.round(correlation.dairyOverlapRate * 100)}% dairy / ${Math.round(correlation.eggOverlapRate * 100)}% eggs`}
                  />
                </div>
              </CardSection>

              <CSVImportExport entries={entries} onImport={setEntries} />
            </div>
          ) : null}

          {activeTab === "history" ? (
            <div className="grid gap-5">
              <PageHeader title="History" subtitle="Review past days and make quick edits." />
              <div className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow)]">
                <label className="flex items-center gap-3 rounded-2xl border border-[var(--border)] px-4 py-3">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by date or note"
                    className="w-full border-none bg-transparent outline-none"
                  />
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    ["all", "All"],
                    ["symptom", "Symptom days"],
                    ["dairy", "Dairy days"],
                    ["egg", "Egg days"],
                    ["workout", "Workout days"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setHistoryFilter(value as typeof historyFilter)}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${
                        historyFilter === value ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length ? (
                <div className="grid gap-3">
                  {filteredHistory.map((entry) => (
                    <HistoryRow key={entry.date} entry={entry} onClick={() => setEditingEntry(entry)} />
                  ))}
                </div>
              ) : (
                <EmptyState title="No entries yet" body="Add your first day to start seeing trends." />
              )}
            </div>
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear today?"
        body="This will remove the saved entry for today."
        confirmLabel="Clear today"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearDate(today);
          setConfirmClear(false);
        }}
      />

      {editingEntry ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/35 p-0 sm:p-6">
          <div className="ml-auto min-h-screen w-full bg-[var(--background)] p-4 sm:min-h-0 sm:max-w-2xl sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Editing {prettyDate(editingEntry.date)}</p>
                <h2 className="text-xl font-semibold text-slate-900">Daily entry</h2>
              </div>
              <button type="button" onClick={() => setEditingEntry(null)} className="rounded-2xl border border-[var(--border)] px-4 py-2">
                Close
              </button>
            </div>
            {renderLogScreen(editingEntry, (partial) => {
              const next = { ...editingEntry, ...partial };
              setEditingEntry(next);
              upsertEntry({ ...partial, date: editingEntry.date });
            })}
            <button
              type="button"
              onClick={() => {
                deleteEntry(editingEntry.date);
                setEditingEntry(null);
              }}
              className="mt-4 min-h-12 w-full rounded-2xl border border-red-200 bg-white px-4 py-3 font-medium text-[var(--danger)]"
            >
              Delete entry
            </button>
          </div>
        </div>
      ) : null}

      <FoodSearchSheet
        key={`${foodSheetDate}-${foodSheetOpen ? "open" : "closed"}`}
        open={foodSheetOpen}
        query={foodSearchQuery}
        onQueryChange={(value) => void handleFoodSearch(value)}
        results={foodSearchResults}
        loading={foodSearchLoading}
        error={foodSearchError}
        recentFoods={recentSelectedFoods}
        favoriteFoods={favoriteFoods}
        onSelectFood={(food) => {
          setSelectedSearchFood(food);
          setFoodSheetOpen(false);
          pushRecentSelectedFood(food);
          setRecentSelectedFoods(getRecentSelectedFoods());
        }}
        onToggleFavorite={(food) => setFavoriteFoods(toggleFavoriteFood(food))}
        onOpenCustom={() => {
          setFoodSheetOpen(false);
          setCustomFoodOpen(true);
        }}
        onClose={() => {
          setFoodSheetOpen(false);
          setEditingFood(null);
          setFoodSearchQuery("");
          setFoodSearchResults([]);
          setFoodSearchError("");
        }}
      />
      <FoodServingSheet
        key={selectedSearchFood ? `${selectedSearchFood.source}-${selectedSearchFood.sourceFoodId}` : "empty"}
        open={Boolean(selectedSearchFood)}
        food={selectedSearchFood}
        onClose={() => {
          setSelectedSearchFood(null);
          setEditingFood(null);
        }}
        onSave={(draft) => saveFood(foodSheetDate, draft)}
      />
      <CustomFoodSheet
        open={customFoodOpen}
        onClose={() => setCustomFoodOpen(false)}
        onSave={(draft) => saveFood(foodSheetDate, draft)}
      />
    </AppShell>
  );
}
