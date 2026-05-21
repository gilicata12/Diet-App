import { SegmentedControl } from "@/components/ui/segmented-control";

export function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <SegmentedControl
        value={value ? "yes" : "no"}
        options={[
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ]}
        onChange={(next) => onChange(next === "yes")}
      />
    </div>
  );
}
