"use client";

import { create } from "zustand";

export type PerformanceMetrics = {
  fps: number;
  frameMs: number;
  geometries: number;
  textures: number;
  triangles: number;
  calls: number;
  meshes: number;
};

type PerfState = PerformanceMetrics & {
  setMetrics: (metrics: PerformanceMetrics) => void;
};

export const usePerfStore = create<PerfState>((set) => ({
  fps: 0,
  frameMs: 0,
  geometries: 0,
  textures: 0,
  triangles: 0,
  calls: 0,
  meshes: 0,
  setMetrics: (metrics) => set(metrics),
}));
