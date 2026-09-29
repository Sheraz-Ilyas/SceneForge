import type { Vector3Tuple } from "@/types/scene";

/** Default OrbitControls / camera framing for the workstation. */
export const DEFAULT_CAMERA_POSITION: Vector3Tuple = [4.5, 3.2, 5.5];
export const DEFAULT_CAMERA_FOV = 45;
export const DEFAULT_CONTROLS_TARGET: Vector3Tuple = [0, 0.75, 0];

export const GROUND_SIZE = 20;
export const GRID_CELL_SIZE = 0.5;
export const GRID_SECTION_SIZE = 2.5;

/** Selection / hover visual feedback colors. */
export const SELECTION_EMISSIVE = "#3b82f6";
export const HOVER_EMISSIVE = "#64748b";
export const SELECTION_EMISSIVE_INTENSITY = 0.35;
export const HOVER_EMISSIVE_INTENSITY = 0.18;

/** Editor transform tools (Milestone 9). */
export type TransformTool = "select" | "translate" | "rotate" | "scale";

export const TRANSFORM_TOOLS: readonly {
  id: TransformTool;
  label: string;
  hint: string;
}[] = [
  { id: "select", label: "Select", hint: "V" },
  { id: "translate", label: "Move", hint: "G" },
  { id: "rotate", label: "Rotate", hint: "R" },
  { id: "scale", label: "Scale", hint: "S" },
] as const;
