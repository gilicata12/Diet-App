import { addDays, addMinutes, eachDayOfInterval, format, formatISO, subMonths } from "date-fns";
import { createEmptyEntry } from "@/lib/utils/entry";
import type { DailyEntry, FoodEntry, Glp1InjectionSite } from "@/lib/types/models";

/** Deterministic [-0.5, 0.5) pseudo-random for stable dev charts */
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) - 0.5;
}

/**
 * ~7 months of dev seed data: weight curve shows ~1 lb/week loss, a 2-week rebound,
 * ~0.5 lb/week loss, then a slight rise — affine-scaled so the first day is `startWeight`
 * and the last day (today) is `endWeight`, with small daily noise for realistic graphs.
 */
export function buildSampleEntries(): DailyEntry[] {
  const end = new Date();
  const start = subMonths(end, 7);
  const days = eachDayOfInterval({ start, end });
  const n = days.length;
  if (n === 0) return [];

  // Phase lengths (~2 mo, 2 wk, long slow loss, short slight gain); must sum to `n`.
  let len1 = Math.min(62, Math.max(28, Math.round(n * 0.29)));
  let len2 = Math.min(14, Math.max(7, Math.round(n * 0.065)));
  let len4 = Math.min(21, Math.max(8, Math.round(n * 0.095)));
  let len3 = n - len1 - len2 - len4;
  while (len3 < 14 && len1 > 21) {
    len1 -= 1;
    len3 = n - len1 - len2 - len4;
  }
  while (len3 < 8 && len4 > 5) {
    len4 -= 1;
    len3 = n - len1 - len2 - len4;
  }
  while (len1 + len2 + len3 + len4 > n) {
    if (len3 > 10) len3 -= 1;
    else if (len1 > 21) len1 -= 1;
    else if (len4 > 5) len4 -= 1;
    else len2 = Math.max(3, len2 - 1);
  }
  while (len1 + len2 + len3 + len4 < n) {
    len3 += 1;
  }

  const outline: number[] = [];
  let acc = 0;
  outline.push(acc);

  const pushDeltas = (count: number, deltaPerDay: number) => {
    for (let k = 0; k < count; k++) {
      acc += deltaPerDay;
      outline.push(acc);
    }
  };

  // One value per calendar day (starts at first-day outline 0).
  pushDeltas(len1 - 1, -1 / 7);
  pushDeltas(len2, 1 / 7);
  pushDeltas(len3, -0.5 / 7);
  pushDeltas(len4, 0.35 / 7);

  if (outline.length !== n) {
    // Should not happen; keep graph code from crashing if month math drifts.
    while (outline.length < n) {
      acc += -0.5 / 7;
      outline.push(acc);
    }
    while (outline.length > n) outline.pop();
  }

  const o0 = outline[0];
  const oLast = outline[n - 1];
  const startWeight = 226;
  const endWeight = 222;
  const denom = oLast - o0 || 1;

  const toWeight = (o: number, index: number) => {
    const base = startWeight + ((o - o0) / denom) * (endWeight - startWeight);
    const jitter =
      0.18 * seededNoise(index) +
      0.12 * seededNoise(index * 3 + 1) +
      0.08 * Math.sin(index / 4.2);
    const w = index === 0 ? startWeight : index === n - 1 ? endWeight : base + jitter;
    return Math.round(w * 10) / 10;
  };

  return days.map((day, index) => {
    const yyyyMmDd = format(day, "yyyy-MM-dd");
    const base = createEmptyEntry(yyyyMmDd);
    const createdAt = formatISO(addDays(day, -index % 3));
    const morningWeight = toWeight(outline[index], index);

    const workoutCompleted = index % 4 !== 0;
    const workoutType =
      index % 6 === 0 ? "strength" : index % 3 === 0 ? "bike" : index % 2 === 0 ? "walk" : "jog";

    // GLP-1 injection every 7 days; cycle through 5 rotation sites
    const injectionSiteOrder: Glp1InjectionSite[] = [
      "left-stomach", "right-stomach", "left-thigh", "right-thigh", "arm",
    ];
    const isInjectionDay = index % 7 === 0;
    const glp1Brand = isInjectionDay ? "ozempic" : "none";
    const glp1Dose = isInjectionDay ? 0.5 : undefined;
    const glp1InjectionSite: Glp1InjectionSite = isInjectionDay
      ? injectionSiteOrder[Math.floor(index / 7) % injectionSiteOrder.length]
      : "none";

    // On injection days and the day after, add a mild symptom to seed realistic overlap data
    const injectionSymptomDay = index % 7 === 1;

    const withEntry: DailyEntry = {
      ...base,
      createdAt,
      updatedAt: createdAt,
      morningWeight,
      bloodPressureSystolic: Math.round(130 + seededNoise(index + 11) * 4 + seededNoise(index + 41) * 2),
      bloodPressureDiastolic: Math.round(80 + seededNoise(index + 19) * 3 + seededNoise(index + 53) * 1.5),
      calories: undefined,
      proteinGrams: undefined,
      steps: Math.round(8000 + Math.sin(index / 22) * 280 + (index / Math.max(n - 1, 1)) * 350 + seededNoise(index + 3) * 120),
      workoutCompleted,
      workoutType: workoutCompleted ? workoutType : "none",
      dairyConsumed: index % 11 === 2 || index % 17 === 5,
      eggsConsumed: index % 13 === 1 || index % 15 === 8,
      stomachSymptoms:
        index % 31 === 7 ? "moderate" : injectionSymptomDay ? "mild" : index % 23 === 4 ? "mild" : "none",
      bowelIssues:
        index % 37 === 6 ? "bloating" : index % 29 === 11 ? "loose stool" : "none",
      waterIntake: Math.round((2 + (index % 5) * 0.35 + seededNoise(index) * 0.25) * 10) / 10,
      sleepHours: Math.round((6.5 + (index % 6) * 0.35 + seededNoise(index + 7) * 0.4) * 10) / 10,
      glp1Brand,
      glp1Dose,
      glp1InjectionSite,
      notes:
        index === Math.floor(n * 0.35)
          ? "Travel week — meals irregular."
          : index === Math.floor(n * 0.62)
            ? "Felt bloated after dairy-heavy dinner."
            : index === n - 5
              ? "Back on routine after plateau."
              : "",
    };

    return withEntry;
  });
}

export function buildSampleFoodEntries(): FoodEntry[] {
  const end = new Date();
  const start = subMonths(end, 7);
  const days = eachDayOfInterval({ start, end });

  /** Three meals/day, all high-protein — daily totals sit ~175–195 g with small jitter */
  const dailyMeals = [
    { name: "Protein shake (2 scoops)", calories: 240, protein: 54 },
    { name: "Grilled chicken & vegetables", calories: 560, protein: 62 },
    { name: "Greek yogurt & cottage cheese bowl", calories: 340, protein: 58 },
  ] as const;

  const items: FoodEntry[] = [];
  let foodIndex = 0;

  for (let d = 0; d < days.length; d++) {
    const day = days[d];
    const date = format(day, "yyyy-MM-dd");

    for (let m = 0; m < dailyMeals.length; m++) {
      const meal = dailyMeals[m];
      const pJitter = Math.round(seededNoise(d * 7 + m * 13) * 3);
      const cJitter = Math.round(seededNoise(d * 5 + m * 11) * 35);
      const proteinGrams = Math.max(48, meal.protein + pJitter);
      const calories = Math.max(180, meal.calories + cJitter);

      items.push({
        id: `food-${date}-${m}`,
        date,
        source: "custom",
        sourceFoodId: `sample-${foodIndex}`,
        name: meal.name,
        servingLabel: "1 serving",
        calories,
        proteinGrams,
        carbsGrams: Math.round(calories * 0.09),
        fatGrams: Math.round(calories * 0.03),
        quantity: 1,
        createdAt: formatISO(addMinutes(day, m * 8)),
        updatedAt: formatISO(addMinutes(day, m * 8)),
      });
      foodIndex++;
    }
  }

  return items;
}
