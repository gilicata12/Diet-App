import { differenceInDays, format, isAfter, parseISO, subDays, subWeeks } from "date-fns";
import type { DailyEntry, DayOfWeek, Settings } from "@/lib/types/models";
import { bowelIssueScore, symptomSeverityScore } from "@/lib/utils/constants";
import { isSymptomDay } from "@/lib/utils/entry";

function definedAverage(values: Array<number | undefined>) {
  const filtered = values.filter((value): value is number => typeof value === "number");
  if (!filtered.length) return undefined;
  return filtered.reduce((sum, value) => sum + value, 0) / filtered.length;
}

function recentEntries(entries: DailyEntry[], days: number) {
  const cutoff = subDays(new Date(), days - 1);
  return entries.filter((entry) => isAfter(parseISO(entry.date), subDays(cutoff, 1)));
}

export function getRollingWeightData(entries: DailyEntry[]) {
  const chronological = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  return chronological.map((entry, index) => {
    const slice = chronological.slice(Math.max(0, index - 6), index + 1);
    const avg = definedAverage(slice.map((item) => item.morningWeight));
    return {
      date: entry.date,
      weight: entry.morningWeight,
      rollingWeight: avg ? Number(avg.toFixed(1)) : undefined,
    };
  });
}

export function getWeeklyAverages(entries: DailyEntry[]) {
  const latestSeven = recentEntries(entries, 7);
  return {
    avgCalories: definedAverage(latestSeven.map((entry) => entry.calories)),
    avgProtein: definedAverage(latestSeven.map((entry) => entry.proteinGrams)),
    avgSteps: definedAverage(latestSeven.map((entry) => entry.steps)),
    workoutsThisWeek: latestSeven.filter((entry) => entry.workoutCompleted).length,
    avgWeight: definedAverage(latestSeven.map((entry) => entry.morningWeight)),
    avgBloodPressureSystolic: definedAverage(latestSeven.map((entry) => entry.bloodPressureSystolic)),
    avgBloodPressureDiastolic: definedAverage(latestSeven.map((entry) => entry.bloodPressureDiastolic)),
  };
}

export function getBloodPressureSeries(entries: DailyEntry[]) {
  return [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((entry) => typeof entry.bloodPressureSystolic === "number" && typeof entry.bloodPressureDiastolic === "number")
    .map((entry) => ({
      date: entry.date,
      systolic: entry.bloodPressureSystolic,
      diastolic: entry.bloodPressureDiastolic,
    }));
}

export function getBloodPressureSummary(entries: DailyEntry[]) {
  const latestSeven = recentEntries(entries, 7).filter(
    (entry) => typeof entry.bloodPressureSystolic === "number" && typeof entry.bloodPressureDiastolic === "number",
  );
  const latest = [...entries].find(
    (entry) => typeof entry.bloodPressureSystolic === "number" && typeof entry.bloodPressureDiastolic === "number",
  );

  return {
    latestSystolic: latest?.bloodPressureSystolic,
    latestDiastolic: latest?.bloodPressureDiastolic,
    avgSystolic: definedAverage(latestSeven.map((entry) => entry.bloodPressureSystolic)),
    avgDiastolic: definedAverage(latestSeven.map((entry) => entry.bloodPressureDiastolic)),
    readingsThisWeek: latestSeven.length,
  };
}

export function getWeightTrend(entries: DailyEntry[]) {
  const chronological = [...recentEntries(entries, 14)].sort((a, b) => a.date.localeCompare(b.date));
  const prior = definedAverage(chronological.slice(0, 7).map((entry) => entry.morningWeight));
  const recent = definedAverage(chronological.slice(-7).map((entry) => entry.morningWeight));
  if (prior === undefined || recent === undefined) {
    return { label: "Not enough data yet", direction: "flat" as const, change: 0 };
  }

  const change = Number((recent - prior).toFixed(1));
  if (change <= -0.6) {
    return { label: "Weight is trending down over the last 7 days", direction: "down" as const, change };
  }
  if (change >= 0.6) {
    return { label: "Weight is trending up over the last 7 days", direction: "up" as const, change };
  }
  return { label: "Weight is mostly flat over the last 7 days", direction: "flat" as const, change };
}

export function getAdherence(entries: DailyEntry[], settings: Settings) {
  const latestSeven = recentEntries(entries, 7);
  const withinCalories = latestSeven.filter((entry) => typeof entry.calories === "number" && entry.calories <= settings.calorieTarget).length;
  const proteinHit = latestSeven.filter((entry) => typeof entry.proteinGrams === "number" && entry.proteinGrams >= settings.proteinTarget).length;
  const stepsHit = latestSeven.filter((entry) => typeof entry.steps === "number" && entry.steps >= settings.stepTarget).length;
  return {
    calorieRate: latestSeven.length ? withinCalories / latestSeven.length : 0,
    proteinRate: latestSeven.length ? proteinHit / latestSeven.length : 0,
    stepRate: latestSeven.length ? stepsHit / latestSeven.length : 0,
  };
}

export function getTriggerCorrelation(entries: DailyEntry[]) {
  const symptomDays = entries.filter(isSymptomDay);
  const dairyDays = entries.filter((entry) => entry.dairyConsumed);
  const eggDays = entries.filter((entry) => entry.eggsConsumed);
  const symptomDaysWithDairy = symptomDays.filter((entry) => entry.dairyConsumed);
  const symptomDaysWithEggs = symptomDays.filter((entry) => entry.eggsConsumed);

  return {
    symptomDays: symptomDays.length,
    dairyDays: dairyDays.length,
    eggDays: eggDays.length,
    symptomDaysWithDairy: symptomDaysWithDairy.length,
    symptomDaysWithEggs: symptomDaysWithEggs.length,
    dairyOverlapRate: symptomDays.length ? symptomDaysWithDairy.length / symptomDays.length : 0,
    eggOverlapRate: symptomDays.length ? symptomDaysWithEggs.length / symptomDays.length : 0,
  };
}

export function getSymptomFrequencySummary(entries: DailyEntry[]) {
  const recent = recentEntries(entries, 14);
  const symptomDays = recent.filter(isSymptomDay).length;
  const score = definedAverage(
    recent.map((entry) => Math.max(symptomSeverityScore[entry.stomachSymptoms], bowelIssueScore[entry.bowelIssues])),
  );
  return {
    symptomDays,
    averageSeverity: score ? Number(score.toFixed(1)) : 0,
  };
}

const DAY_NAME_TO_INDEX: Record<DayOfWeek, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
};

export function getGlp1Insights(entries: DailyEntry[], scheduledDay: DayOfWeek | null = null) {
  const injectionDays = [...entries]
    .filter((entry) => typeof entry.glp1Dose === "number" && entry.glp1InjectionSite !== "none")
    .sort((a, b) => b.date.localeCompare(a.date));

  const lastInjection = injectionDays[0] ?? null;
  const daysSinceLast = lastInjection ? differenceInDays(new Date(), parseISO(lastInjection.date)) : null;
  const totalDoses = injectionDays.length;

  // Symptom overlap: injection day or the day after had elevated symptoms
  const injectionDates = new Set(injectionDays.map((e) => e.date));
  const symptomAfterInjection = entries.filter((entry) => {
    const prevDate = new Date(parseISO(entry.date));
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().slice(0, 10);
    return isSymptomDay(entry) && (injectionDates.has(entry.date) || injectionDates.has(prevDateStr));
  });
  const symptomOverlapRate = totalDoses > 0 ? Math.round((symptomAfterInjection.length / totalDoses) * 100) : 0;

  // Last 3 sites for rotation awareness
  const recentSites = injectionDays.slice(0, 3).map((e) => e.glp1InjectionSite);

  // Schedule adherence: over the past 8 weeks, how many scheduled days had a dose logged?
  let scheduleAdherence: number | null = null;
  let scheduledWeeksChecked = 0;
  let doseOnScheduledDay = 0;

  if (scheduledDay !== null) {
    const targetDow = DAY_NAME_TO_INDEX[scheduledDay];
    const entryDateSet = new Set(injectionDates);
    const today = new Date();

    for (let w = 0; w < 8; w++) {
      const weekAgo = subWeeks(today, w);
      // Walk back to the most recent occurrence of the target DOW in that week
      const diff = (weekAgo.getDay() - targetDow + 7) % 7;
      const scheduledDate = subDays(weekAgo, diff);
      // Only count weeks that are fully in the past relative to today
      if (scheduledDate > today) continue;
      scheduledWeeksChecked += 1;
      const dateStr = format(scheduledDate, "yyyy-MM-dd");
      if (entryDateSet.has(dateStr)) doseOnScheduledDay += 1;
    }
    scheduleAdherence = scheduledWeeksChecked > 0
      ? Math.round((doseOnScheduledDay / scheduledWeeksChecked) * 100)
      : null;
  }

  return {
    lastInjectionDate: lastInjection?.date ?? null,
    lastDose: lastInjection?.glp1Dose ?? null,
    lastBrand: lastInjection?.glp1Brand ?? null,
    daysSinceLast,
    totalDoses,
    symptomOverlapRate,
    recentSites,
    scheduleAdherence,
    scheduledWeeksChecked,
  };
}

export function getInsightMessages(entries: DailyEntry[], settings: Settings) {
  if (entries.length < 4) {
    return ["Not enough data yet"];
  }

  const messages: string[] = [];
  const trend = getWeightTrend(entries);
  const adherence = getAdherence(entries, settings);
  const correlation = getTriggerCorrelation(entries);

  messages.push(trend.label);

  if (adherence.proteinRate < 0.5) {
    messages.push("Protein is below target on most days");
  }
  if (adherence.stepRate >= 0.7) {
    messages.push("Step count is consistent this week");
  }
  if (correlation.symptomDays < 3) {
    messages.push("Symptoms are too sparse for clear trigger insight");
  } else {
    if (correlation.dairyOverlapRate >= 0.6) {
      messages.push("Symptoms appear more often on dairy days");
    }
    if (correlation.eggOverlapRate >= 0.6) {
      messages.push("Symptoms appear more often on egg days");
    }
  }

  return Array.from(new Set(messages));
}
