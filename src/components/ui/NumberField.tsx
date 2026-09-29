"use client";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
};

/** Compact labeled numeric input for inspector transforms / material values. */
export function NumberField({
  label,
  value,
  onChange,
  step = 0.01,
  min,
  max,
  disabled = false,
}: NumberFieldProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-[11px] text-slate-400">
      <span className="uppercase tracking-wider">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.valueAsNumber;
          if (Number.isFinite(next)) {
            onChange(next);
          }
        }}
        className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
      />
    </label>
  );
}
