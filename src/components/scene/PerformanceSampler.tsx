"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";

import { usePerfStore } from "@/store/perfStore";

/**
 * Samples renderer.info + approximate FPS inside the R3F render loop.
 * Writes into a tiny store so ordinary UI can display metrics.
 */
export function PerformanceSampler() {
  const { gl, scene } = useThree();
  const frames = useRef(0);
  const last = useRef(performance.now());
  const frameDelta = useRef(0);

  useFrame((_, delta) => {
    frames.current += 1;
    frameDelta.current = delta * 1000;
    const now = performance.now();

    if (now - last.current < 750) {
      return;
    }

    const elapsed = (now - last.current) / 1000;
    const fps = frames.current / Math.max(elapsed, 0.001);
    frames.current = 0;
    last.current = now;

    let meshes = 0;
    scene.traverse((obj) => {
      if ((obj as { isMesh?: boolean }).isMesh) {
        meshes += 1;
      }
    });

    const info = gl.info;
    // Avoid notifying React every frame — only push sampled metrics.
    usePerfStore.getState().setMetrics({
      fps,
      frameMs: frameDelta.current,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      triangles: info.render.triangles,
      calls: info.render.calls,
      meshes,
    });
  });

  return null;
}
