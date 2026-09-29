"use client";

import {
  getQualitySettings,
  useEditorStore,
  type LabCount,
  type QualityMode,
} from "@/store/editorStore";

const LAB_COUNTS: LabCount[] = [0, 10, 100, 500, 1000, 5000];

/** Developer performance lab + rendering quality controls. */
export function PerformanceLabPanel() {
  const quality = useEditorStore((state) => state.quality);
  const setQuality = useEditorStore((state) => state.setQuality);
  const labCount = useEditorStore((state) => state.labCount);
  const setLabCount = useEditorStore((state) => state.setLabCount);
  const labMode = useEditorStore((state) => state.labMode);
  const setLabMode = useEditorStore((state) => state.setLabMode);
  const showLodDemo = useEditorStore((state) => state.showLodDemo);
  const setShowLodDemo = useEditorStore((state) => state.setShowLodDemo);

  const settings = getQualitySettings(quality);

  return (
    <section className="border-b border-slate-800 px-3 py-3">
      <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Performance Lab
      </h2>

      <p className="mb-2 text-[10px] text-slate-500">
        Quality mode changes real renderer settings (DPR, shadows), not just a label.
      </p>

      <div className="mb-3 flex flex-wrap gap-1">
        {(["high", "balanced", "performance"] as QualityMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setQuality(mode)}
            className={`rounded border px-2 py-1 text-[11px] capitalize ${
              quality === mode
                ? "border-sky-500/70 bg-sky-500/10 text-sky-100"
                : "border-slate-700 text-slate-300 hover:border-slate-500"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <p className="mb-3 text-[10px] text-slate-500">
        DPR ≤ {settings.dpr[1]} · Shadows {settings.shadows ? "on" : "off"} · Map{" "}
        {settings.shadowMapSize}
      </p>

      <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
        Stress objects
      </p>
      <div className="mb-2 flex flex-wrap gap-1">
        {LAB_COUNTS.map((count) => (
          <button
            key={count}
            type="button"
            onClick={() => setLabCount(count)}
            className={`rounded border px-2 py-1 text-[11px] ${
              labCount === count
                ? "border-amber-500/70 bg-amber-500/10 text-amber-100"
                : "border-slate-700 text-slate-300 hover:border-slate-500"
            }`}
          >
            {count === 0 ? "Off" : count}
          </button>
        ))}
      </div>

      <div className="mb-2 flex gap-1">
        <button
          type="button"
          onClick={() => setLabMode("unoptimized")}
          className={`flex-1 rounded border px-2 py-1 text-[11px] ${
            labMode === "unoptimized"
              ? "border-rose-500/60 bg-rose-500/10 text-rose-100"
              : "border-slate-700 text-slate-300"
          }`}
        >
          Many meshes
        </button>
        <button
          type="button"
          onClick={() => setLabMode("instanced")}
          className={`flex-1 rounded border px-2 py-1 text-[11px] ${
            labMode === "instanced"
              ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-100"
              : "border-slate-700 text-slate-300"
          }`}
        >
          Instanced
        </button>
      </div>

      <button
        type="button"
        onClick={() => setShowLodDemo(!showLodDemo)}
        className={`w-full rounded border px-2 py-1.5 text-[11px] ${
          showLodDemo
            ? "border-violet-500/60 bg-violet-500/10 text-violet-100"
            : "border-slate-700 text-slate-300"
        }`}
      >
        LOD demo: {showLodDemo ? "On" : "Off"}
      </button>

      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
        Instancing reduces draw calls when many objects share geometry/material.
        Unique materials, selection, and per-object interaction still need
        individual meshes.
      </p>
    </section>
  );
}
