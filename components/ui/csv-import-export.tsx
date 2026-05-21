"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { DailyEntry } from "@/lib/types/models";
import { entriesToCsv, importEntriesFromCsv } from "@/lib/utils/csv";

export function CSVImportExport({
  entries,
  onImport,
}: {
  entries: DailyEntry[];
  onImport: (next: DailyEntry[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [summary, setSummary] = useState<string>("");

  function handleExport() {
    const blob = new Blob([entriesToCsv(entries)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "daily-health-tracker.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(file: File) {
    const text = await file.text();
    const result = importEntriesFromCsv(text, entries);
    onImport(result.entries);
    setSummary(`Imported ${result.imported} rows${result.invalid ? `, skipped ${result.invalid} invalid` : ""}.`);
  }

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow)]">
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={handleExport} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-slate-700"
        >
          <Upload className="h-4 w-4" />
          Import CSV
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void handleImport(file);
            }
          }}
        />
      </div>
      {summary ? <p className="mt-3 text-sm text-slate-500">{summary}</p> : null}
    </div>
  );
}
