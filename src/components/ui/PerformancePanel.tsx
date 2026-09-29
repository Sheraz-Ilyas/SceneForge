"use client";

import { usePerfStore } from "@/store/perfStore";

/** Ordinary UI panel reading approximate/exact metrics from the sampler. */
export function PerformancePanel() {
  const fps = usePerfStore((state) => state.fps);
  const frameMs = usePerfStore((state) => state.frameMs);
  const calls = usePerfStore((state) => state.calls);
  const triangles = usePerfStore((state) => state.triangles);
  const meshes = usePerfStore((state) => state.meshes);
  const geometries = usePerfStore((state) => state.geometries);

  return (
    <div className="rounded border border-slate-700/80 bg-slate-950/80 px-2.5 py-2 text-[10px] text-slate-300">
      <p className="mb-1 font-semibold uppercase tracking-wider text-slate-500">
        Performance
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
        <dt>FPS (approx)</dt>
        <dd className="text-right font-mono text-slate-100">{fps.toFixed(0)}</dd>
        <dt>Frame ms (approx)</dt>
        <dd className="text-right font-mono text-slate-100">
          {frameMs.toFixed(1)}
        </dd>
        <dt>Draw calls</dt>
        <dd className="text-right font-mono text-slate-100">{calls}</dd>
        <dt>Triangles</dt>
        <dd className="text-right font-mono text-slate-100">{triangles}</dd>
        <dt>Meshes</dt>
        <dd className="text-right font-mono text-slate-100">{meshes}</dd>
        <dt>Geometries</dt>
        <dd className="text-right font-mono text-slate-100">{geometries}</dd>
      </dl>
    </div>
  );
}
