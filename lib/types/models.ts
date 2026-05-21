import { z } from "zod";
import { glp1MedicationKeys } from "@/lib/utils/glp1-medications";

export const workoutTypes = ["walk", "strength", "bike", "jog", "other", "none"] as const;
export const stomachSymptomLevels = ["none", "mild", "moderate", "severe"] as const;
export const bowelIssueTypes = ["none", "bloating", "cramps", "loose stool", "diarrhea"] as const;
export const glp1InjectionSites = ["none", "left-stomach", "right-stomach", "left-thigh", "right-thigh", "arm"] as const;

const nullableNumber = z
  .union([z.number(), z.nan()])
  .optional()
  .transform((value) => (typeof value === "number" && !Number.isNaN(value) ? value : undefined));

const positiveNumber = z
  .union([z.number(), z.nan()])
  .transform((value) => (typeof value === "number" && !Number.isNaN(value) ? value : 0));

export const dailyEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  morningWeight: nullableNumber,
  bloodPressureSystolic: nullableNumber,
  bloodPressureDiastolic: nullableNumber,
  calories: nullableNumber,
  proteinGrams: nullableNumber,
  steps: nullableNumber,
  workoutCompleted: z.boolean(),
  workoutType: z.enum(workoutTypes),
  dairyConsumed: z.boolean(),
  eggsConsumed: z.boolean(),
  stomachSymptoms: z.enum(stomachSymptomLevels),
  bowelIssues: z.enum(bowelIssueTypes),
  waterIntake: nullableNumber,
  sleepHours: nullableNumber,
  glp1Brand: z.enum(glp1MedicationKeys as unknown as [string, ...string[]]).default("none"),
  glp1Dose: nullableNumber,
  glp1InjectionSite: z.enum(glp1InjectionSites).default("none"),
  notes: z.string().max(500).default(""),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
export type DayOfWeek = (typeof daysOfWeek)[number];

export const settingsSchema = z.object({
  calorieTarget: z.number().min(0).max(10000),
  proteinTarget: z.number().min(0).max(1000),
  stepTarget: z.number().min(0).max(100000),
  glp1InjectionDay: z.enum(daysOfWeek).nullable().default(null),
});

export const foodSourceSchema = z.enum(["usda", "custom"]);

export const foodEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: foodSourceSchema,
  sourceFoodId: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  servingLabel: z.string().trim().min(1).max(120),
  quantity: z.number().min(0.1).max(100).default(1),
  calories: positiveNumber,
  proteinGrams: positiveNumber,
  carbsGrams: positiveNumber,
  fatGrams: positiveNumber,
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export type WorkoutType = (typeof workoutTypes)[number];
export type StomachSymptoms = (typeof stomachSymptomLevels)[number];
export type BowelIssues = (typeof bowelIssueTypes)[number];
export type Glp1InjectionSite = (typeof glp1InjectionSites)[number];
export type { Glp1MedicationKey } from "@/lib/utils/glp1-medications";
export type DailyEntry = z.infer<typeof dailyEntrySchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type FoodEntry = z.infer<typeof foodEntrySchema>;
export type FoodSource = z.infer<typeof foodSourceSchema>;

export type FoodServingOption = {
  id: string;
  label: string;
  unit: string;
  amount: number;
  grams?: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  isDefault?: boolean;
};

export type FoodSearchResult = {
  source: FoodSource;
  sourceFoodId: string;
  name: string;
  brandName?: string;
  servingDescription: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  servings: FoodServingOption[];
};

export const csvFieldOrder: Array<keyof DailyEntry> = [
  "date",
  "morningWeight",
  "bloodPressureSystolic",
  "bloodPressureDiastolic",
  "calories",
  "proteinGrams",
  "steps",
  "workoutCompleted",
  "workoutType",
  "dairyConsumed",
  "eggsConsumed",
  "stomachSymptoms",
  "bowelIssues",
  "waterIntake",
  "sleepHours",
  "glp1Brand",
  "glp1Dose",
  "glp1InjectionSite",
  "notes",
  "id",
  "createdAt",
  "updatedAt",
];

export const defaultSettings: Settings = {
  calorieTarget: 2100,
  proteinTarget: 170,
  stepTarget: 8000,
  glp1InjectionDay: null,
};

export type AppTab = "log" | "dashboard" | "history";
