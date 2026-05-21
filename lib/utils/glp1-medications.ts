/** Branded GLP-1 / GIP+GLP-1 medications with standard approved dose steps. */
export type Glp1MedicationKey =
  | "none"
  | "ozempic"
  | "wegovy"
  | "mounjaro"
  | "zepbound"
  | "victoza"
  | "saxenda"
  | "trulicity"
  | "rybelsus"
  | "other";

export type Glp1Medication = {
  /** Display name */
  brand: string;
  /** Generic / active ingredient */
  drug: string;
  /** Injection frequency */
  frequency: "weekly" | "daily" | "twice-daily" | "oral-daily";
  /** Approved dose steps in mg */
  doses: number[];
};

export const glp1MedicationKeys: ReadonlyArray<Glp1MedicationKey> = [
  "none",
  "ozempic",
  "wegovy",
  "mounjaro",
  "zepbound",
  "victoza",
  "saxenda",
  "trulicity",
  "rybelsus",
  "other",
];

export const glp1MedicationCatalog: Record<Glp1MedicationKey, Glp1Medication> = {
  none: {
    brand: "None",
    drug: "",
    frequency: "weekly",
    doses: [],
  },
  ozempic: {
    brand: "Ozempic",
    drug: "Semaglutide",
    frequency: "weekly",
    doses: [0.25, 0.5, 1, 2],
  },
  wegovy: {
    brand: "Wegovy",
    drug: "Semaglutide",
    frequency: "weekly",
    doses: [0.25, 0.5, 1, 1.7, 2.4],
  },
  mounjaro: {
    brand: "Mounjaro",
    drug: "Tirzepatide",
    frequency: "weekly",
    doses: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  zepbound: {
    brand: "Zepbound",
    drug: "Tirzepatide",
    frequency: "weekly",
    doses: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  victoza: {
    brand: "Victoza",
    drug: "Liraglutide",
    frequency: "daily",
    doses: [0.6, 1.2, 1.8],
  },
  saxenda: {
    brand: "Saxenda",
    drug: "Liraglutide",
    frequency: "daily",
    doses: [0.6, 1.2, 1.8, 2.4, 3],
  },
  trulicity: {
    brand: "Trulicity",
    drug: "Dulaglutide",
    frequency: "weekly",
    doses: [0.75, 1.5, 3, 4.5],
  },
  rybelsus: {
    brand: "Rybelsus",
    drug: "Semaglutide",
    frequency: "oral-daily",
    doses: [3, 7, 14],
  },
  other: {
    brand: "Other / Compounded",
    drug: "",
    frequency: "weekly",
    doses: [],
  },
};

export const frequencyLabel: Record<Glp1Medication["frequency"], string> = {
  weekly: "Once weekly",
  daily: "Once daily",
  "twice-daily": "Twice daily",
  "oral-daily": "Oral, once daily",
};
