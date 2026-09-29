"use client";

import { NumberField } from "@/components/ui/NumberField";
import type { Vector3Tuple } from "@/types/scene";

type Vector3FieldProps = {
  label: string;
  value: Vector3Tuple;
  onChange: (value: Vector3Tuple) => void;
  step?: number;
  min?: number;
  disabled?: boolean;
  labels?: [string, string, string];
};

/** XYZ numeric triplet editor used by the inspector. */
export function Vector3Field({
  label,
  value,
  onChange,
  step = 0.01,
  min,
  disabled = false,
  labels = ["X", "Y", "Z"],
}: Vector3FieldProps) {
  const updateAxis = (axis: 0 | 1 | 2, next: number) => {
    const copy: Vector3Tuple = [value[0], value[1], value[2]];
    copy[axis] = next;
    onChange(copy);
  };

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div className="grid grid-cols-3 gap-2">
        <NumberField
          label={labels[0]}
          value={roundDisplay(value[0])}
          step={step}
          min={min}
          disabled={disabled}
          onChange={(next) => updateAxis(0, next)}
        />
        <NumberField
          label={labels[1]}
          value={roundDisplay(value[1])}
          step={step}
          min={min}
          disabled={disabled}
          onChange={(next) => updateAxis(1, next)}
        />
        <NumberField
          label={labels[2]}
          value={roundDisplay(value[2])}
          step={step}
          min={min}
          disabled={disabled}
          onChange={(next) => updateAxis(2, next)}
        />
      </div>
    </div>
  );
}

function roundDisplay(value: number): number {
  return Math.round(value * 1000) / 1000;
}
