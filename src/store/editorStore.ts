"use client";

import { create } from "zustand";

export type QualityMode = "high" | "balanced" | "performance";

export type LabCount = 0 | 10 | 100 | 500 | 1000 | 5000;

export type LabMode = "unoptimized" | "instanced";

export type QualitySettings = {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  antialias: boolean;
  showFog: boolean;
};

export function getQualitySettings(mode: QualityMode): QualitySettings {
  switch (mode) {
    case "high":
      return {
        dpr: [1, 2],
        shadows: true,
        shadowMapSize: 2048,
        antialias: true,
        showFog: true,
      };
    case "balanced":
      return {
        dpr: [1, 1.5],
        shadows: true,
        shadowMapSize: 1024,
        antialias: true,
        showFog: true,
      };
    case "performance":
      return {
        dpr: [1, 1],
        shadows: false,
        shadowMapSize: 512,
        antialias: false,
        showFog: false,
      };
    default: {
      const _exhaustive: never = mode;
      return _exhaustive;
    }
  }
}

type EditorUiState = {
  quality: QualityMode;
  labCount: LabCount;
  labMode: LabMode;
  showLodDemo: boolean;
  /** Daylight / sun + sky fill. When off, dimmer indoor artificial lighting only. */
  naturalLight: boolean;
  leftOpen: boolean;
  rightOpen: boolean;
  setQuality: (quality: QualityMode) => void;
  setLabCount: (count: LabCount) => void;
  setLabMode: (mode: LabMode) => void;
  setShowLodDemo: (value: boolean) => void;
  setNaturalLight: (value: boolean) => void;
  toggleNaturalLight: () => void;
  toggleLeft: () => void;
  toggleRight: () => void;
  setLeftOpen: (value: boolean) => void;
  setRightOpen: (value: boolean) => void;
};

/**
 * Editor chrome / rendering settings — separate from scene product state
 * so lab/quality tweaks do not pollute undo history.
 */
export const useEditorStore = create<EditorUiState>((set) => ({
  quality: "balanced",
  labCount: 0,
  labMode: "instanced",
  showLodDemo: false,
  naturalLight: true,
  leftOpen: false,
  rightOpen: false,
  setQuality: (quality) => set({ quality }),
  setLabCount: (labCount) => set({ labCount }),
  setLabMode: (labMode) => set({ labMode }),
  setShowLodDemo: (showLodDemo) => set({ showLodDemo }),
  setNaturalLight: (naturalLight) => set({ naturalLight }),
  toggleNaturalLight: () =>
    set((state) => ({ naturalLight: !state.naturalLight })),
  toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setLeftOpen: (leftOpen) => set({ leftOpen }),
  setRightOpen: (rightOpen) => set({ rightOpen }),
}));
