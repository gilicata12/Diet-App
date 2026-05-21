"use client";

import { daysOfWeek, type DayOfWeek, type Settings } from "@/lib/types/models";
import { CardSection } from "@/components/ui/card-section";
import { NumericInputRow } from "@/components/ui/numeric-input-row";

const DAY_LABELS: Record<DayOfWeek, string> = {
  sunday: "Sun",
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
};

export function SettingsPanel({
  settings,
  onChange,
}: {
  settings: Settings;
  onChange: (next: Settings) => void;
}) {
  return (
    <div className="grid gap-4">
      <CardSection title="Targets" helper="Adjust your daily targets any time.">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumericInputRow
            id="calorie-target"
            label="Calories"
            value={settings.calorieTarget}
            onChange={(value) => onChange({ ...settings, calorieTarget: value ?? settings.calorieTarget })}
          />
          <NumericInputRow
            id="protein-target"
            label="Protein"
            value={settings.proteinTarget}
            onChange={(value) => onChange({ ...settings, proteinTarget: value ?? settings.proteinTarget })}
            suffix="g"
          />
          <NumericInputRow
            id="step-target"
            label="Steps"
            value={settings.stepTarget}
            onChange={(value) => onChange({ ...settings, stepTarget: value ?? settings.stepTarget })}
          />
        </div>
      </CardSection>

      <CardSection title="GLP-1 schedule" helper="Set your weekly injection day to get reminders and track adherence.">
        <div className="grid gap-2">
          <span className="text-sm font-medium text-slate-600">Injection day</span>
          <div className="flex flex-wrap gap-2">
            {daysOfWeek.map((day) => {
              const active = settings.glp1InjectionDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => onChange({ ...settings, glp1InjectionDay: active ? null : day })}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {DAY_LABELS[day]}
                </button>
              );
            })}
          </div>
        </div>
      </CardSection>
    </div>
  );
}
