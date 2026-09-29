import type { RoomConfig, RoomType } from "@/types/scene";

export type RoomPreset = {
  type: RoomType;
  label: string;
  description: string;
  defaults: Omit<RoomConfig, "type" | "name">;
};

/** Curated room workspaces with sensible metric defaults. */
export const ROOM_PRESETS: readonly RoomPreset[] = [
  {
    type: "office",
    label: "Office",
    description: "Open office / work bay",
    defaults: {
      width: 5,
      depth: 4,
      height: 2.7,
      wallColor: "#d8dee9",
      floorColor: "#8b7355",
      showCeiling: false,
      showFrontWall: false,
    },
  },
  {
    type: "home-office",
    label: "Home Office",
    description: "Compact work-from-home room",
    defaults: {
      width: 3.5,
      depth: 3,
      height: 2.6,
      wallColor: "#e8e4dc",
      floorColor: "#c4a574",
      showCeiling: false,
      showFrontWall: false,
    },
  },
  {
    type: "living-room",
    label: "Living Room",
    description: "Lounge / living space",
    defaults: {
      width: 6,
      depth: 5,
      height: 2.7,
      wallColor: "#f0ebe3",
      floorColor: "#a67c52",
      showCeiling: false,
      showFrontWall: false,
    },
  },
  {
    type: "bedroom",
    label: "Bedroom",
    description: "Sleep / rest space",
    defaults: {
      width: 4,
      depth: 3.5,
      height: 2.6,
      wallColor: "#e6eef5",
      floorColor: "#b8956c",
      showCeiling: false,
      showFrontWall: false,
    },
  },
  {
    type: "studio",
    label: "Studio",
    description: "Larger open studio floor",
    defaults: {
      width: 8,
      depth: 6,
      height: 3,
      wallColor: "#eceff4",
      floorColor: "#6b7280",
      showCeiling: false,
      showFrontWall: false,
    },
  },
  {
    type: "custom",
    label: "Custom",
    description: "Define your own room size",
    defaults: {
      width: 4,
      depth: 4,
      height: 2.7,
      wallColor: "#e5e7eb",
      floorColor: "#78716c",
      showCeiling: false,
      showFrontWall: false,
    },
  },
] as const;

export const ROOM_SIZE_LIMITS = {
  width: { min: 2, max: 20, step: 0.1 },
  depth: { min: 2, max: 20, step: 0.1 },
  height: { min: 2.2, max: 5, step: 0.1 },
} as const;

export function createRoomFromPreset(type: RoomType): RoomConfig {
  const preset = ROOM_PRESETS.find((item) => item.type === type) ?? ROOM_PRESETS[0]!;
  return {
    type: preset.type,
    name: preset.label,
    ...preset.defaults,
  };
}

export function getDefaultRoom(): RoomConfig {
  return createRoomFromPreset("office");
}

export function clampRoomSize(value: number, axis: "width" | "depth" | "height"): number {
  const limits = ROOM_SIZE_LIMITS[axis];
  return Math.min(limits.max, Math.max(limits.min, Math.round(value * 10) / 10));
}

export function isRoomConfig(value: unknown): value is RoomConfig {
  if (!value || typeof value !== "object") {
    return false;
  }

  const room = value as Partial<RoomConfig>;
  return (
    typeof room.type === "string" &&
    typeof room.name === "string" &&
    typeof room.width === "number" &&
    typeof room.depth === "number" &&
    typeof room.height === "number" &&
    typeof room.wallColor === "string" &&
    typeof room.floorColor === "string" &&
    typeof room.showCeiling === "boolean" &&
    typeof room.showFrontWall === "boolean"
  );
}
