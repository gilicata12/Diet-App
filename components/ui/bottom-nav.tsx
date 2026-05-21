"use client";

import { BarChart3, ClipboardList, History } from "lucide-react";
import type { AppTab } from "@/lib/types/models";
import { cn } from "@/lib/utils/cn";

const tabs = [
  { id: "log", label: "Log", icon: ClipboardList },
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "history", label: "History", icon: History },
] as const;

export function BottomNav({ activeTab, onChange }: { activeTab: AppTab; onChange: (tab: AppTab) => void }) {
  return (
    <nav className="mx-auto grid max-w-xl grid-cols-3 px-3 py-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-medium transition",
              active ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-slate-500 hover:bg-slate-50",
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
