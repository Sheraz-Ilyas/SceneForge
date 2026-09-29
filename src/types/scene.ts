/** Serializable 3D vector as [x, y, z]. Prefer this over Three.js Vector3 in app state. */
export type Vector3Tuple = [number, number, number];

/** Lightweight material config — color + PBR hints for MeshStandardMaterial. */
export type MaterialConfig = {
  color: string;
  roughness: number;
  metalness: number;
};

/** Product / component kinds used by primitive catalog products. */
export type SceneObjectType =
  | "desk-surface"
  | "desk-leg"
  | "drawer"
  | "monitor"
  | "monitor-stand"
  | "accessory"
  | "chair-seat"
  | "chair-back"
  | "chair-leg"
  | "cabinet-body"
  | "cabinet-door"
  | "shelf-board"
  | "plant-pot"
  | "plant-foliage"
  | "sofa-base"
  | "sofa-back"
  | "sofa-cushion"
  | "table-top"
  | "table-leg"
  | "bed-frame"
  | "mattress"
  | "headboard"
  | "tv-screen"
  | "rug"
  | "whiteboard"
  | "group";

export type ProductKind =
  | "desk"
  | "chair"
  | "cabinet"
  | "monitor"
  | "shelf"
  | "lamp"
  | "plant"
  | "sofa"
  | "coffee-table"
  | "side-table"
  | "tv-stand"
  | "bed"
  | "nightstand"
  | "wardrobe"
  | "dining-table"
  | "bookcase"
  | "filing-cabinet"
  | "whiteboard"
  | "ottoman"
  | "rug";

/**
 * Application-level scene object.
 * This is the source of truth — never persist Three.js Object3D instances.
 */
export type SceneObject = {
  id: string;
  name: string;
  type: SceneObjectType;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: Vector3Tuple;
  material: MaterialConfig;
  visible: boolean;
  locked: boolean;
  parentId: string | null;
  price: number;
  geometry: PrimitiveGeometry;
};

export type PrimitiveGeometry =
  | { kind: "box"; args: Vector3Tuple }
  | {
      kind: "cylinder";
      args: [
        radiusTop: number,
        radiusBottom: number,
        height: number,
        segments?: number,
      ];
    }
  | {
      kind: "sphere";
      args: [radius: number, widthSegments?: number, heightSegments?: number];
    };

export type CameraPreset = "front" | "back" | "left" | "right" | "top" | "reset";

export type CameraRequest =
  | { kind: "preset"; preset: CameraPreset; nonce: number }
  | { kind: "focus"; objectId: string; nonce: number };

/** Workspace / room environment surrounding configurable products. */
export type RoomType =
  | "office"
  | "home-office"
  | "living-room"
  | "bedroom"
  | "studio"
  | "custom";

export type RoomConfig = {
  type: RoomType;
  name: string;
  /** Interior width along X, in meters. */
  width: number;
  /** Interior depth along Z, in meters. */
  depth: number;
  /** Ceiling height along Y, in meters. */
  height: number;
  wallColor: string;
  floorColor: string;
  showCeiling: boolean;
  /** When false, the +Z wall is omitted for a clearer viewing angle. */
  showFrontWall: boolean;
};

export type SavedConfiguration = {
  version: 2;
  id: string;
  name: string;
  updatedAt: string;
  objects: SceneObject[];
  selectedId: string | null;
  room: RoomConfig;
};

export type HistorySnapshot = {
  objects: SceneObject[];
  selectedId: string | null;
  room: RoomConfig;
};
