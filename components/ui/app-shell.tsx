"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function AppShell({
  children,
  bottomNav,
}: {
  children: ReactNode;
  bottomNav: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-slate-800">
      <main className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">{children}</main>
      <div className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-white/95 backdrop-blur md:hidden")}>
        {bottomNav}
      </div>
    </div>
  );
}
