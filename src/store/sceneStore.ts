import type { TransformTool } from "@/constants/scene";
import {
  clampRoomSize,
  createRoomFromPreset,
  getDefaultRoom,
} from "@/constants/rooms";
import {
  createProduct,
  createWorkstation,
} from "@/lib/createWorkstation";
import { duplicateSubtree, findRootId, getDescendantIds } from "@/lib/hierarchy";
import {
  getActiveConfigurationId,
  getConfiguration,
  listConfigurations,
  saveConfiguration as persistConfiguration,
  setActiveConfigurationId,
  deleteConfiguration as removeConfiguration,
} from "@/lib/persistence";
import type {
  CameraPreset,
  CameraRequest,
  HistorySnapshot,
  MaterialConfig,
  ProductKind,
  RoomConfig,
  RoomType,
  SavedConfiguration,
  SceneObject,
  Vector3Tuple,
} from "@/types/scene";
import { create } from "zustand";

type TransformUpdate = {
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: Vector3Tuple;
};

const MAX_HISTORY = 50;

type SceneState = {
  objects: SceneObject[];
  room: RoomConfig;
  selectedId: string | null;
  hoveredId: string | null;
  tool: TransformTool;
  isTransforming: boolean;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  cameraRequest: CameraRequest | null;
  activeConfigurationId: string | null;
  configurationName: string;
  savedConfigurations: SavedConfiguration[];

  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  clearSelection: () => void;
  setTool: (tool: TransformTool) => void;
  setTransforming: (value: boolean) => void;
  requestCameraPreset: (preset: CameraPreset) => void;
  requestFocusSelected: () => void;
  clearCameraRequest: () => void;

  setRoomType: (type: RoomType) => void;
  updateRoomSize: (
    size: Partial<Pick<RoomConfig, "width" | "depth" | "height">>,
  ) => void;
  updateRoomAppearance: (
    patch: Partial<
      Pick<
        RoomConfig,
        "wallColor" | "floorColor" | "showCeiling" | "showFrontWall"
      >
    >,
  ) => void;

  updateTransform: (id: string, transform: TransformUpdate) => void;
  updateMaterial: (id: string, material: Partial<MaterialConfig>) => void;
  applyMaterial: (id: string, material: MaterialConfig) => void;
  setObjectVisible: (id: string, visible: boolean) => void;
  setObjectLocked: (id: string, locked: boolean) => void;
  renameObject: (id: string, name: string) => void;
  commitRename: (id: string, name: string) => void;
  setObjectPrice: (id: string, price: number) => void;

  addProduct: (kind: ProductKind) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  setConfigurationName: (name: string) => void;
  saveCurrentConfiguration: () => SavedConfiguration | null;
  loadConfigurationById: (id: string) => boolean;
  deleteConfigurationById: (id: string) => void;
  refreshSavedConfigurations: () => void;
  resetScene: () => void;

  getObjectById: (id: string) => SceneObject | undefined;
};

function patchObject(
  objects: SceneObject[],
  id: string,
  patch: Partial<SceneObject> | ((object: SceneObject) => Partial<SceneObject>),
): SceneObject[] {
  return objects.map((object) => {
    if (object.id !== id) {
      return object;
    }

    const nextPatch = typeof patch === "function" ? patch(object) : patch;
    return { ...object, ...nextPatch };
  });
}

function snapshotOf(state: {
  objects: SceneObject[];
  selectedId: string | null;
  room: RoomConfig;
}): HistorySnapshot {
  return {
    objects: structuredClone(state.objects),
    selectedId: state.selectedId,
    room: structuredClone(state.room),
  };
}

function nextPlacementOrigin(
  objects: SceneObject[],
  room: RoomConfig,
): Vector3Tuple {
  const roots = objects.filter((object) => object.parentId === null);
  const index = roots.length;
  const margin = 0.6;
  const maxX = Math.max(room.width / 2 - margin, 0.5);
  const maxZ = Math.max(room.depth / 2 - margin, 0.5);
  const x = ((index * 0.55) % (maxX * 1.6)) - maxX * 0.3;
  const z = ((index * 0.4) % (maxZ * 1.4)) - maxZ * 0.2;
  return [
    Math.min(maxX, Math.max(-maxX, x)),
    0,
    Math.min(maxZ, Math.max(-maxZ, z)),
  ];
}

/**
 * Application scene state — source of truth for the 3D scene.
 * Undo/redo records meaningful object-graph changes, not per-frame transforms.
 */
export const useSceneStore = create<SceneState>((set, get) => {
  const pushHistory = () => {
    const { objects, selectedId, room, past } = get();
    const nextPast = [...past, snapshotOf({ objects, selectedId, room })];
    if (nextPast.length > MAX_HISTORY) {
      nextPast.shift();
    }
    set({ past: nextPast, future: [] });
  };

  const applyTracked = (recipe: () => void) => {
    pushHistory();
    recipe();
  };

  return {
    objects: createWorkstation(),
    room: getDefaultRoom(),
    selectedId: null,
    hoveredId: null,
    tool: "select",
    isTransforming: false,
    past: [],
    future: [],
    cameraRequest: null,
    activeConfigurationId: null,
    configurationName: "Untitled configuration",
    savedConfigurations: [],

    select: (id) => {
      if (!id) {
        set({ selectedId: null });
        return;
      }

      const object = get().objects.find((item) => item.id === id);
      if (!object) {
        return;
      }

      set({ selectedId: id });
    },

    hover: (id) => {
      if (!id) {
        set({ hoveredId: null });
        return;
      }

      const object = get().objects.find((item) => item.id === id);
      if (!object || object.type === "group" || !object.visible) {
        set({ hoveredId: null });
        return;
      }

      set({ hoveredId: id });
    },

    clearSelection: () => set({ selectedId: null, hoveredId: null }),

    setTool: (tool) => set({ tool }),

    setTransforming: (value) => set({ isTransforming: value }),

    requestCameraPreset: (preset) =>
      set({
        cameraRequest: { kind: "preset", preset, nonce: Date.now() },
      }),

    requestFocusSelected: () => {
      const { selectedId } = get();
      if (!selectedId) {
        return;
      }

      set({
        cameraRequest: {
          kind: "focus",
          objectId: selectedId,
          nonce: Date.now(),
        },
      });
    },

    clearCameraRequest: () => set({ cameraRequest: null }),

    setRoomType: (type) => {
      applyTracked(() => {
        const next = createRoomFromPreset(type);
        // Preserve custom size tweaks only when switching to custom from current dims.
        if (type === "custom") {
          const current = get().room;
          set({
            room: {
              ...next,
              width: current.width,
              depth: current.depth,
              height: current.height,
              wallColor: current.wallColor,
              floorColor: current.floorColor,
              showCeiling: current.showCeiling,
              showFrontWall: current.showFrontWall,
            },
          });
          return;
        }

        set({
          room: next,
          cameraRequest: {
            kind: "preset",
            preset: "reset",
            nonce: Date.now(),
          },
        });
      });
    },

    updateRoomSize: (size) => {
      applyTracked(() => {
        const current = get().room;
        set({
          room: {
            ...current,
            type: current.type === "custom" ? "custom" : current.type,
            width:
              size.width !== undefined
                ? clampRoomSize(size.width, "width")
                : current.width,
            depth:
              size.depth !== undefined
                ? clampRoomSize(size.depth, "depth")
                : current.depth,
            height:
              size.height !== undefined
                ? clampRoomSize(size.height, "height")
                : current.height,
          },
        });
      });
    },

    updateRoomAppearance: (patch) => {
      applyTracked(() => {
        set({
          room: {
            ...get().room,
            ...patch,
          },
        });
      });
    },

    updateTransform: (id, transform) => {
      const current = get().getObjectById(id);
      if (!current || current.locked) {
        return;
      }

      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, {
            ...(transform.position ? { position: transform.position } : {}),
            ...(transform.rotation ? { rotation: transform.rotation } : {}),
            ...(transform.scale ? { scale: transform.scale } : {}),
          }),
        });
      });
    },

    updateMaterial: (id, material) => {
      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, (object) => ({
            material: { ...object.material, ...material },
          })),
        });
      });
    },

    applyMaterial: (id, material) => {
      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, {
            material: { ...material },
          }),
        });
      });
    },

    setObjectVisible: (id, visible) => {
      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, { visible }),
          ...(visible === false && get().selectedId === id
            ? { selectedId: null, hoveredId: null }
            : {}),
        });
      });
    },

    setObjectLocked: (id, locked) => {
      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, { locked }),
        });
      });
    },

    renameObject: (id, name) => {
      // Intermediate typing should not flood history — use commitRename on blur.
      set({
        objects: patchObject(get().objects, id, { name }),
      });
    },

    commitRename: (id, name) => {
      const trimmed = name.trim() || "Untitled";
      const current = get().getObjectById(id);
      if (!current || current.name === trimmed) {
        if (current && current.name !== trimmed) {
          set({
            objects: patchObject(get().objects, id, { name: trimmed }),
          });
        }
        return;
      }

      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, { name: trimmed }),
        });
      });
    },

    setObjectPrice: (id, price) => {
      if (!Number.isFinite(price) || price < 0) {
        return;
      }

      applyTracked(() => {
        set({
          objects: patchObject(get().objects, id, { price }),
        });
      });
    },

    addProduct: (kind) => {
      applyTracked(() => {
        const created = createProduct(
          kind,
          nextPlacementOrigin(get().objects, get().room),
        );
        const root = created.find((object) => object.parentId === null);
        set({
          objects: [...get().objects, ...created],
          selectedId: root?.id ?? get().selectedId,
        });
      });
    },

    deleteSelected: () => {
      const { selectedId, objects } = get();
      if (!selectedId) {
        return;
      }

      const target = objects.find((object) => object.id === selectedId);
      if (!target) {
        return;
      }

      // Delete the whole product when a child is selected.
      const rootId =
        target.parentId === null
          ? target.id
          : findRootId(objects, target.id) ?? target.id;
      const descendantIds = getDescendantIds(objects, rootId);
      const removeIds = new Set([rootId, ...descendantIds]);

      applyTracked(() => {
        set({
          objects: get().objects.filter((object) => !removeIds.has(object.id)),
          selectedId: null,
          hoveredId: null,
        });
      });
    },

    duplicateSelected: () => {
      const { selectedId, objects } = get();
      if (!selectedId) {
        return;
      }

      const target = objects.find((object) => object.id === selectedId);
      if (!target) {
        return;
      }

      const rootId =
        target.parentId === null
          ? target.id
          : findRootId(objects, target.id) ?? target.id;

      const clones = duplicateSubtree(objects, rootId);
      if (clones.length === 0) {
        return;
      }

      const newRoot = clones.find((object) => object.parentId === null);

      applyTracked(() => {
        set({
          objects: [...get().objects, ...clones],
          selectedId: newRoot?.id ?? null,
        });
      });
    },

    undo: () => {
      const { past, future, objects, selectedId, room } = get();
      if (past.length === 0) {
        return;
      }

      const previous = past[past.length - 1]!;
      const remaining = past.slice(0, -1);
      set({
        past: remaining,
        future: [snapshotOf({ objects, selectedId, room }), ...future],
        objects: structuredClone(previous.objects),
        selectedId: previous.selectedId,
        room: structuredClone(previous.room),
        hoveredId: null,
        isTransforming: false,
      });
    },

    redo: () => {
      const { past, future, objects, selectedId, room } = get();
      if (future.length === 0) {
        return;
      }

      const next = future[0]!;
      const remaining = future.slice(1);
      set({
        future: remaining,
        past: [...past, snapshotOf({ objects, selectedId, room })],
        objects: structuredClone(next.objects),
        selectedId: next.selectedId,
        room: structuredClone(next.room),
        hoveredId: null,
        isTransforming: false,
      });
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    setConfigurationName: (name) => set({ configurationName: name }),

    saveCurrentConfiguration: () => {
      if (typeof window === "undefined") {
        return null;
      }

      const {
        objects,
        selectedId,
        configurationName,
        activeConfigurationId,
        room,
      } = get();
      const saved = persistConfiguration({
        id: activeConfigurationId,
        name: configurationName,
        objects,
        selectedId,
        room,
      });

      set({
        activeConfigurationId: saved.id,
        configurationName: saved.name,
        savedConfigurations: listConfigurations(),
      });

      return saved;
    },

    loadConfigurationById: (id) => {
      const saved = getConfiguration(id);
      if (!saved) {
        return false;
      }

      set({
        objects: structuredClone(saved.objects),
        selectedId: saved.selectedId,
        room: structuredClone(saved.room),
        hoveredId: null,
        past: [],
        future: [],
        activeConfigurationId: saved.id,
        configurationName: saved.name,
        isTransforming: false,
      });
      setActiveConfigurationId(saved.id);
      return true;
    },

    deleteConfigurationById: (id) => {
      removeConfiguration(id);
      const { activeConfigurationId } = get();
      set({
        savedConfigurations: listConfigurations(),
        ...(activeConfigurationId === id
          ? { activeConfigurationId: null }
          : {}),
      });
    },

    refreshSavedConfigurations: () => {
      if (typeof window === "undefined") {
        return;
      }

      const activeId = getActiveConfigurationId();
      const configurations = listConfigurations();
      set({
        savedConfigurations: configurations,
        activeConfigurationId: activeId,
        configurationName:
          configurations.find((item) => item.id === activeId)?.name ??
          get().configurationName,
      });
    },

    resetScene: () => {
      applyTracked(() => {
        set({
          objects: createWorkstation(),
          room: getDefaultRoom(),
          selectedId: null,
          hoveredId: null,
          activeConfigurationId: null,
          configurationName: "Untitled configuration",
        });
        setActiveConfigurationId(null);
      });
    },

    getObjectById: (id) => get().objects.find((item) => item.id === id),
  };
});


declare global {
  interface Window {
    __sceneStore?: typeof useSceneStore;
  }
}

if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  window.__sceneStore = useSceneStore;
}
