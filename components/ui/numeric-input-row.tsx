type NumericInputRowProps = {
  id: string;
  label: string;
  value?: number;
  step?: number;
  min?: number;
  placeholder?: string;
  suffix?: string;
  onChange: (value: number | undefined) => void;
};

export function NumericInputRow({
  id,
  label,
  value,
  step = 1,
  min = 0,
  placeholder,
  suffix,
  onChange,
}: NumericInputRowProps) {
  return (
    <label htmlFor={id} className="grid gap-2">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-slate-50 px-4 py-3 focus-within:border-[var(--accent)] focus-within:bg-white">
        <input
          id={id}
          inputMode="decimal"
          type="number"
          min={min}
          step={step}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(event) => {
            const next = event.target.value;
            onChange(next === "" ? undefined : Number(next));
          }}
          className="w-full border-none bg-transparent text-lg font-semibold text-slate-900 outline-none"
        />
        {suffix ? <span className="text-sm text-slate-500">{suffix}</span> : null}
      </div>
    </label>
  );
}
