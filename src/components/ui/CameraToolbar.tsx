"use client";

import type { CameraPreset } from "@/types/scene";
import { useSceneStore } from "@/store/sceneStore";

const PRESETS: { id: CameraPreset; label: string }[] = [
  { id: "reset", label: "Reset" },
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "top", label: "Top" },
];

/** Camera preset + focus controls (Milestone 11). */
export function CameraToolbar() {
  const requestCameraPreset = useSceneStore(
    (state) => state.requestCameraPreset,
  );
  const requestFocusSelected = useSceneStore(
    (state) => state.requestFocusSelected,
  );
  const selectedId = useSceneStore((state) => state.selectedId);

  return (
    <div className="flex flex-wrap items-center gap-1">
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => requestCameraPreset(preset.id)}
          className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 hover:text-white"
        >
          {preset.label}
        </button>
      ))}
      <button
        type="button"
        disabled={!selectedId}
        onClick={() => requestFocusSelected()}
        className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        Focus
      </button>
    </div>
  );
}
