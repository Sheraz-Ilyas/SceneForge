import { createId } from "@/lib/createId";
import { getDefaultRoom, isRoomConfig } from "@/constants/rooms";
import type { RoomConfig, SavedConfiguration, SceneObject } from "@/types/scene";

const STORAGE_KEY = "sceneforge:configurations";
const ACTIVE_KEY = "sceneforge:active-configuration-id";

function readAll(): SavedConfiguration[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(normalizeConfiguration)
      .filter((item): item is SavedConfiguration => item !== null);
  } catch {
    return [];
  }
}

function writeAll(configurations: SavedConfiguration[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(configurations));
}

/** Accepts v1 (no room) and v2 configs; always returns v2. */
function normalizeConfiguration(value: unknown): SavedConfiguration | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<SavedConfiguration> & {
    version?: number;
    room?: unknown;
  };

  if (
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    typeof candidate.updatedAt !== "string" ||
    !Array.isArray(candidate.objects)
  ) {
    return null;
  }

  return {
    version: 2,
    id: candidate.id,
    name: candidate.name,
    updatedAt: candidate.updatedAt,
    objects: candidate.objects as SceneObject[],
    selectedId:
      typeof candidate.selectedId === "string" || candidate.selectedId === null
        ? candidate.selectedId
        : null,
    room: isRoomConfig(candidate.room) ? candidate.room : getDefaultRoom(),
  };
}

export function listConfigurations(): SavedConfiguration[] {
  return readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getConfiguration(id: string): SavedConfiguration | null {
  return readAll().find((item) => item.id === id) ?? null;
}

export function saveConfiguration(input: {
  id?: string | null;
  name: string;
  objects: SceneObject[];
  selectedId: string | null;
  room: RoomConfig;
}): SavedConfiguration {
  const existing = input.id ? getConfiguration(input.id) : null;
  const saved: SavedConfiguration = {
    version: 2,
    id: existing?.id ?? createId("cfg"),
    name: input.name.trim() || "Untitled configuration",
    updatedAt: new Date().toISOString(),
    objects: structuredClone(input.objects),
    selectedId: input.selectedId,
    room: structuredClone(input.room),
  };

  const others = readAll().filter((item) => item.id !== saved.id);
  writeAll([saved, ...others]);
  window.localStorage.setItem(ACTIVE_KEY, saved.id);
  return saved;
}

export function deleteConfiguration(id: string): void {
  writeAll(readAll().filter((item) => item.id !== id));
  if (window.localStorage.getItem(ACTIVE_KEY) === id) {
    window.localStorage.removeItem(ACTIVE_KEY);
  }
}

export function duplicateConfiguration(id: string): SavedConfiguration | null {
  const source = getConfiguration(id);
  if (!source) {
    return null;
  }

  return saveConfiguration({
    name: `${source.name} Copy`,
    objects: structuredClone(source.objects),
    selectedId: null,
    room: structuredClone(source.room),
  });
}

export function getActiveConfigurationId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(ACTIVE_KEY);
}

export function setActiveConfigurationId(id: string | null): void {
  if (id) {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } else {
    window.localStorage.removeItem(ACTIVE_KEY);
  }
}
