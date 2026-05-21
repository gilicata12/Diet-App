import { cn } from "@/lib/utils/cn";

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: ReadonlyArray<{ label: string; value: T }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-12 rounded-xl px-4 py-2 text-sm font-medium transition",
              active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
