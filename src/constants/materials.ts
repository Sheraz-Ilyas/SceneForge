import type { MaterialConfig } from "@/types/scene";

export type MaterialCategory = "wood" | "metal" | "plastic";

export type MaterialPresetId =
  | "wood-walnut"
  | "wood-oak"
  | "wood-white-oak"
  | "metal-black"
  | "metal-silver"
  | "metal-white"
  | "plastic-black"
  | "plastic-white"
  | "plastic-gray";

export type MaterialPreset = {
  id: MaterialPresetId;
  name: string;
  category: MaterialCategory;
  material: MaterialConfig;
};

/** Curated MeshStandardMaterial presets for Milestone 10. */
export const MATERIAL_PRESETS: readonly MaterialPreset[] = [
  {
    id: "wood-walnut",
    name: "Walnut",
    category: "wood",
    material: { color: "#5c4033", roughness: 0.72, metalness: 0.04 },
  },
  {
    id: "wood-oak",
    name: "Oak",
    category: "wood",
    material: { color: "#8b6914", roughness: 0.65, metalness: 0.05 },
  },
  {
    id: "wood-white-oak",
    name: "White Oak",
    category: "wood",
    material: { color: "#d2b48c", roughness: 0.68, metalness: 0.04 },
  },
  {
    id: "metal-black",
    name: "Black",
    category: "metal",
    material: { color: "#2a2a2e", roughness: 0.35, metalness: 0.85 },
  },
  {
    id: "metal-silver",
    name: "Silver",
    category: "metal",
    material: { color: "#c0c5ce", roughness: 0.28, metalness: 0.9 },
  },
  {
    id: "metal-white",
    name: "White",
    category: "metal",
    material: { color: "#f3f4f6", roughness: 0.3, metalness: 0.8 },
  },
  {
    id: "plastic-black",
    name: "Black",
    category: "plastic",
    material: { color: "#1f2937", roughness: 0.55, metalness: 0.08 },
  },
  {
    id: "plastic-white",
    name: "White",
    category: "plastic",
    material: { color: "#f9fafb", roughness: 0.5, metalness: 0.05 },
  },
  {
    id: "plastic-gray",
    name: "Gray",
    category: "plastic",
    material: { color: "#6b7280", roughness: 0.55, metalness: 0.1 },
  },
] as const;

export const MATERIAL_CATEGORIES: readonly MaterialCategory[] = [
  "wood",
  "metal",
  "plastic",
];

export function getMaterialPreset(
  id: MaterialPresetId,
): MaterialPreset | undefined {
  return MATERIAL_PRESETS.find((preset) => preset.id === id);
}

export function getPresetsByCategory(
  category: MaterialCategory,
): MaterialPreset[] {
  return MATERIAL_PRESETS.filter((preset) => preset.category === category);
}

/** Best-effort match of a material config to a known preset id. */
export function findMatchingPresetId(
  material: MaterialConfig,
): MaterialPresetId | null {
  const match = MATERIAL_PRESETS.find(
    (preset) =>
      preset.material.color.toLowerCase() === material.color.toLowerCase() &&
      Math.abs(preset.material.roughness - material.roughness) < 0.02 &&
      Math.abs(preset.material.metalness - material.metalness) < 0.02,
  );

  return match?.id ?? null;
}
