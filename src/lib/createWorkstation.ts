import { createId } from "@/lib/createId";
import { getMaterialPreset } from "@/constants/materials";
import type {
  MaterialConfig,
  ProductKind,
  RoomType,
  SceneObject,
  SceneObjectType,
  Vector3Tuple,
} from "@/types/scene";

/**
 * How to add a new product
 * -----------------------
 * 1. Add a `ProductKind` union member in `src/types/scene.ts`.
 * 2. Add any new mesh `SceneObjectType` values if needed.
 * 3. Write `createYourProduct(origin)` below (group + child meshes).
 * 4. Wire it in `createProduct()` switch.
 * 5. Add an entry to `PRODUCT_LIBRARY` with `rooms` tags.
 * 6. The Products panel picks it up automatically.
 */

function mat(id: Parameters<typeof getMaterialPreset>[0]): MaterialConfig {
  return { ...getMaterialPreset(id)!.material };
}

function offsetObjects(
  objects: SceneObject[],
  offset: Vector3Tuple,
): SceneObject[] {
  return objects.map((object) => {
    if (object.parentId !== null) {
      return object;
    }

    return {
      ...object,
      position: [
        object.position[0] + offset[0],
        object.position[1] + offset[1],
        object.position[2] + offset[2],
      ],
    };
  });
}

type PartInput = {
  id?: string;
  name: string;
  type: SceneObjectType;
  position: Vector3Tuple;
  material: MaterialConfig;
  parentId: string | null;
  price: number;
  geometry: SceneObject["geometry"];
};

function part(input: PartInput): SceneObject {
  return {
    id: input.id ?? createId(input.type),
    name: input.name,
    type: input.type,
    position: input.position,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    material: input.material,
    visible: true,
    locked: false,
    parentId: input.parentId,
    price: input.price,
    geometry: input.geometry,
  };
}

/** Initial scene content — one modular desk workstation. */
export function createWorkstation(): SceneObject[] {
  return createDeskProduct([0, 0, 0]);
}

export function createDeskProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodOak = mat("wood-oak");
  const woodWalnut = mat("wood-walnut");
  const metalBlack = mat("metal-black");
  const plasticGray = mat("plastic-gray");
  const plasticBlack = mat("plastic-black");
  const groupId = createId("desk");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Modular Desk",
        type: "group",
        position: [0, 0, 0],
        material: woodOak,
        parentId: null,
        price: 900,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Desktop Surface",
        type: "desk-surface",
        position: [0, 0.75, 0],
        material: woodOak,
        parentId: groupId,
        price: 150,
        geometry: { kind: "box", args: [1.6, 0.05, 0.8] },
      }),
      part({
        name: "Left Leg",
        type: "desk-leg",
        position: [-0.7, 0.375, 0],
        material: metalBlack,
        parentId: groupId,
        price: 80,
        geometry: { kind: "box", args: [0.08, 0.75, 0.7] },
      }),
      part({
        name: "Right Leg",
        type: "desk-leg",
        position: [0.7, 0.375, 0],
        material: metalBlack,
        parentId: groupId,
        price: 80,
        geometry: { kind: "box", args: [0.08, 0.75, 0.7] },
      }),
      part({
        name: "Drawer",
        type: "drawer",
        position: [0.35, 0.55, 0.15],
        material: woodWalnut,
        parentId: groupId,
        price: 180,
        geometry: { kind: "box", args: [0.45, 0.12, 0.45] },
      }),
      part({
        name: "Monitor Stand",
        type: "monitor-stand",
        position: [0, 0.8, -0.15],
        material: plasticGray,
        parentId: groupId,
        price: 40,
        geometry: { kind: "box", args: [0.25, 0.08, 0.2] },
      }),
      part({
        name: "Monitor",
        type: "monitor",
        position: [0, 1.15, -0.15],
        material: plasticBlack,
        parentId: groupId,
        price: 320,
        geometry: { kind: "box", args: [0.7, 0.42, 0.04] },
      }),
      part({
        name: "Desk Lamp",
        type: "accessory",
        position: [0.55, 0.9, 0.2],
        material: metalBlack,
        parentId: groupId,
        price: 60,
        geometry: { kind: "cylinder", args: [0.04, 0.06, 0.28, 16] },
      }),
    ],
    origin,
  );
}

export function createChairProduct(origin: Vector3Tuple = [0, 0, 1.2]): SceneObject[] {
  const plasticBlack = mat("plastic-black");
  const metalSilver = mat("metal-silver");
  const groupId = createId("chair");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Ergonomic Chair",
        type: "group",
        position: [0, 0, 0],
        material: plasticBlack,
        parentId: null,
        price: 450,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Seat",
        type: "chair-seat",
        position: [0, 0.45, 0],
        material: plasticBlack,
        parentId: groupId,
        price: 120,
        geometry: { kind: "box", args: [0.45, 0.08, 0.45] },
      }),
      part({
        name: "Back",
        type: "chair-back",
        position: [0, 0.75, -0.2],
        material: plasticBlack,
        parentId: groupId,
        price: 100,
        geometry: { kind: "box", args: [0.42, 0.5, 0.06] },
      }),
      part({
        name: "Chair Base",
        type: "chair-leg",
        position: [0, 0.22, 0],
        material: metalSilver,
        parentId: groupId,
        price: 80,
        geometry: { kind: "cylinder", args: [0.04, 0.08, 0.4, 12] },
      }),
    ],
    origin,
  );
}

export function createCabinetProduct(origin: Vector3Tuple = [2, 0, 0]): SceneObject[] {
  const woodWalnut = mat("wood-walnut");
  const metalBlack = mat("metal-black");
  const groupId = createId("cabinet");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Cabinet",
        type: "group",
        position: [0, 0, 0],
        material: woodWalnut,
        parentId: null,
        price: 520,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Cabinet Body",
        type: "cabinet-body",
        position: [0, 0.6, 0],
        material: woodWalnut,
        parentId: groupId,
        price: 380,
        geometry: { kind: "box", args: [0.7, 1.2, 0.4] },
      }),
      part({
        name: "Cabinet Door",
        type: "cabinet-door",
        position: [0, 0.6, 0.21],
        material: woodWalnut,
        parentId: groupId,
        price: 120,
        geometry: { kind: "box", args: [0.65, 1.1, 0.03] },
      }),
      part({
        name: "Handle",
        type: "accessory",
        position: [0.22, 0.6, 0.24],
        material: metalBlack,
        parentId: groupId,
        price: 20,
        geometry: { kind: "box", args: [0.03, 0.12, 0.02] },
      }),
    ],
    origin,
  );
}

export function createMonitorProduct(origin: Vector3Tuple = [0, 0, -1.2]): SceneObject[] {
  const plasticBlack = mat("plastic-black");
  const plasticGray = mat("plastic-gray");
  const groupId = createId("monitor-prod");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Standalone Monitor",
        type: "group",
        position: [0, 0, 0],
        material: plasticBlack,
        parentId: null,
        price: 380,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Monitor Base",
        type: "monitor-stand",
        position: [0, 0.05, 0],
        material: plasticGray,
        parentId: groupId,
        price: 40,
        geometry: { kind: "box", args: [0.3, 0.04, 0.22] },
      }),
      part({
        name: "Monitor Neck",
        type: "monitor-stand",
        position: [0, 0.35, -0.05],
        material: plasticGray,
        parentId: groupId,
        price: 30,
        geometry: { kind: "box", args: [0.05, 0.55, 0.04] },
      }),
      part({
        name: "Screen",
        type: "monitor",
        position: [0, 0.75, 0],
        material: plasticBlack,
        parentId: groupId,
        price: 310,
        geometry: { kind: "box", args: [0.75, 0.45, 0.04] },
      }),
    ],
    origin,
  );
}

export function createShelfProduct(origin: Vector3Tuple = [-2, 0, 0]): SceneObject[] {
  const woodWhiteOak = mat("wood-white-oak");
  const metalBlack = mat("metal-black");
  const groupId = createId("shelf");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Shelf",
        type: "group",
        position: [0, 0, 0],
        material: woodWhiteOak,
        parentId: null,
        price: 220,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Left Post",
        type: "accessory",
        position: [-0.45, 0.6, 0],
        material: metalBlack,
        parentId: groupId,
        price: 40,
        geometry: { kind: "box", args: [0.04, 1.2, 0.04] },
      }),
      part({
        name: "Right Post",
        type: "accessory",
        position: [0.45, 0.6, 0],
        material: metalBlack,
        parentId: groupId,
        price: 40,
        geometry: { kind: "box", args: [0.04, 1.2, 0.04] },
      }),
      part({
        name: "Shelf Board",
        type: "shelf-board",
        position: [0, 0.4, 0],
        material: woodWhiteOak,
        parentId: groupId,
        price: 70,
        geometry: { kind: "box", args: [0.95, 0.03, 0.3] },
      }),
      part({
        name: "Shelf Board",
        type: "shelf-board",
        position: [0, 0.8, 0],
        material: woodWhiteOak,
        parentId: groupId,
        price: 70,
        geometry: { kind: "box", args: [0.95, 0.03, 0.3] },
      }),
    ],
    origin,
  );
}

export function createLampProduct(origin: Vector3Tuple = [1.2, 0, 1]): SceneObject[] {
  const metalSilver = mat("metal-silver");
  const plasticWhite = mat("plastic-white");
  const groupId = createId("floor-lamp");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Floor Lamp",
        type: "group",
        position: [0, 0, 0],
        material: metalSilver,
        parentId: null,
        price: 140,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Lamp Base",
        type: "accessory",
        position: [0, 0.04, 0],
        material: metalSilver,
        parentId: groupId,
        price: 40,
        geometry: { kind: "cylinder", args: [0.18, 0.18, 0.05, 24] },
      }),
      part({
        name: "Lamp Pole",
        type: "accessory",
        position: [0, 0.7, 0],
        material: metalSilver,
        parentId: groupId,
        price: 40,
        geometry: { kind: "cylinder", args: [0.025, 0.025, 1.3, 12] },
      }),
      part({
        name: "Lamp Shade",
        type: "accessory",
        position: [0, 1.4, 0],
        material: plasticWhite,
        parentId: groupId,
        price: 60,
        geometry: { kind: "cylinder", args: [0.12, 0.2, 0.22, 24] },
      }),
    ],
    origin,
  );
}

export function createPlantProduct(origin: Vector3Tuple = [-1.2, 0, 1]): SceneObject[] {
  const plasticGray = mat("plastic-gray");
  const foliage = { color: "#3f7d4e", roughness: 0.85, metalness: 0 };
  const groupId = createId("plant");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Plant",
        type: "group",
        position: [0, 0, 0],
        material: plasticGray,
        parentId: null,
        price: 75,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Pot",
        type: "plant-pot",
        position: [0, 0.15, 0],
        material: plasticGray,
        parentId: groupId,
        price: 25,
        geometry: { kind: "cylinder", args: [0.12, 0.1, 0.28, 16] },
      }),
      part({
        name: "Foliage",
        type: "plant-foliage",
        position: [0, 0.45, 0],
        material: foliage,
        parentId: groupId,
        price: 50,
        geometry: { kind: "sphere", args: [0.22, 16, 12] },
      }),
    ],
    origin,
  );
}

export function createSofaProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const fabric = { color: "#4b5563", roughness: 0.85, metalness: 0.02 };
  const cushion = { color: "#6b7280", roughness: 0.8, metalness: 0 };
  const groupId = createId("sofa");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Sofa",
        type: "group",
        position: [0, 0, 0],
        material: fabric,
        parentId: null,
        price: 1100,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Sofa Base",
        type: "sofa-base",
        position: [0, 0.28, 0],
        material: fabric,
        parentId: groupId,
        price: 600,
        geometry: { kind: "box", args: [2.0, 0.35, 0.85] },
      }),
      part({
        name: "Sofa Back",
        type: "sofa-back",
        position: [0, 0.65, -0.32],
        material: fabric,
        parentId: groupId,
        price: 280,
        geometry: { kind: "box", args: [2.0, 0.55, 0.18] },
      }),
      part({
        name: "Left Arm",
        type: "sofa-cushion",
        position: [-0.92, 0.45, 0.05],
        material: cushion,
        parentId: groupId,
        price: 110,
        geometry: { kind: "box", args: [0.16, 0.4, 0.75] },
      }),
      part({
        name: "Right Arm",
        type: "sofa-cushion",
        position: [0.92, 0.45, 0.05],
        material: cushion,
        parentId: groupId,
        price: 110,
        geometry: { kind: "box", args: [0.16, 0.4, 0.75] },
      }),
    ],
    origin,
  );
}

export function createCoffeeTableProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodWalnut = mat("wood-walnut");
  const metalBlack = mat("metal-black");
  const groupId = createId("coffee-table");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Coffee Table",
        type: "group",
        position: [0, 0, 0],
        material: woodWalnut,
        parentId: null,
        price: 280,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Table Top",
        type: "table-top",
        position: [0, 0.4, 0],
        material: woodWalnut,
        parentId: groupId,
        price: 160,
        geometry: { kind: "box", args: [1.1, 0.05, 0.55] },
      }),
      part({
        name: "Leg",
        type: "table-leg",
        position: [-0.45, 0.2, -0.2],
        material: metalBlack,
        parentId: groupId,
        price: 30,
        geometry: { kind: "cylinder", args: [0.03, 0.03, 0.4, 12] },
      }),
      part({
        name: "Leg",
        type: "table-leg",
        position: [0.45, 0.2, -0.2],
        material: metalBlack,
        parentId: groupId,
        price: 30,
        geometry: { kind: "cylinder", args: [0.03, 0.03, 0.4, 12] },
      }),
      part({
        name: "Leg",
        type: "table-leg",
        position: [-0.45, 0.2, 0.2],
        material: metalBlack,
        parentId: groupId,
        price: 30,
        geometry: { kind: "cylinder", args: [0.03, 0.03, 0.4, 12] },
      }),
      part({
        name: "Leg",
        type: "table-leg",
        position: [0.45, 0.2, 0.2],
        material: metalBlack,
        parentId: groupId,
        price: 30,
        geometry: { kind: "cylinder", args: [0.03, 0.03, 0.4, 12] },
      }),
    ],
    origin,
  );
}

export function createSideTableProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodOak = mat("wood-oak");
  const groupId = createId("side-table");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Side Table",
        type: "group",
        position: [0, 0, 0],
        material: woodOak,
        parentId: null,
        price: 160,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Top",
        type: "table-top",
        position: [0, 0.5, 0],
        material: woodOak,
        parentId: groupId,
        price: 90,
        geometry: { kind: "cylinder", args: [0.28, 0.28, 0.04, 24] },
      }),
      part({
        name: "Stem",
        type: "table-leg",
        position: [0, 0.25, 0],
        material: woodOak,
        parentId: groupId,
        price: 40,
        geometry: { kind: "cylinder", args: [0.04, 0.06, 0.48, 12] },
      }),
      part({
        name: "Base",
        type: "accessory",
        position: [0, 0.03, 0],
        material: woodOak,
        parentId: groupId,
        price: 30,
        geometry: { kind: "cylinder", args: [0.22, 0.22, 0.04, 24] },
      }),
    ],
    origin,
  );
}

export function createTvStandProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodWalnut = mat("wood-walnut");
  const plasticBlack = mat("plastic-black");
  const groupId = createId("tv-stand");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "TV Stand",
        type: "group",
        position: [0, 0, 0],
        material: woodWalnut,
        parentId: null,
        price: 640,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Console",
        type: "cabinet-body",
        position: [0, 0.25, 0],
        material: woodWalnut,
        parentId: groupId,
        price: 320,
        geometry: { kind: "box", args: [1.6, 0.5, 0.4] },
      }),
      part({
        name: "TV Screen",
        type: "tv-screen",
        position: [0, 0.95, -0.05],
        material: plasticBlack,
        parentId: groupId,
        price: 320,
        geometry: { kind: "box", args: [1.4, 0.8, 0.06] },
      }),
    ],
    origin,
  );
}

export function createBedProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodWalnut = mat("wood-walnut");
  const mattress = { color: "#e5e7eb", roughness: 0.9, metalness: 0 };
  const groupId = createId("bed");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Bed",
        type: "group",
        position: [0, 0, 0],
        material: woodWalnut,
        parentId: null,
        price: 980,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Bed Frame",
        type: "bed-frame",
        position: [0, 0.2, 0],
        material: woodWalnut,
        parentId: groupId,
        price: 420,
        geometry: { kind: "box", args: [1.6, 0.25, 2.1] },
      }),
      part({
        name: "Mattress",
        type: "mattress",
        position: [0, 0.42, 0],
        material: mattress,
        parentId: groupId,
        price: 380,
        geometry: { kind: "box", args: [1.5, 0.22, 2.0] },
      }),
      part({
        name: "Headboard",
        type: "headboard",
        position: [0, 0.7, -0.95],
        material: woodWalnut,
        parentId: groupId,
        price: 180,
        geometry: { kind: "box", args: [1.6, 0.9, 0.08] },
      }),
    ],
    origin,
  );
}

export function createNightstandProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodOak = mat("wood-oak");
  const groupId = createId("nightstand");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Nightstand",
        type: "group",
        position: [0, 0, 0],
        material: woodOak,
        parentId: null,
        price: 190,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Body",
        type: "cabinet-body",
        position: [0, 0.3, 0],
        material: woodOak,
        parentId: groupId,
        price: 140,
        geometry: { kind: "box", args: [0.45, 0.55, 0.4] },
      }),
      part({
        name: "Drawer",
        type: "drawer",
        position: [0, 0.35, 0.18],
        material: woodOak,
        parentId: groupId,
        price: 50,
        geometry: { kind: "box", args: [0.38, 0.12, 0.08] },
      }),
    ],
    origin,
  );
}

export function createWardrobeProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodWhiteOak = mat("wood-white-oak");
  const metalBlack = mat("metal-black");
  const groupId = createId("wardrobe");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Wardrobe",
        type: "group",
        position: [0, 0, 0],
        material: woodWhiteOak,
        parentId: null,
        price: 780,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Body",
        type: "cabinet-body",
        position: [0, 1.0, 0],
        material: woodWhiteOak,
        parentId: groupId,
        price: 620,
        geometry: { kind: "box", args: [1.2, 2.0, 0.55] },
      }),
      part({
        name: "Left Door",
        type: "cabinet-door",
        position: [-0.3, 1.0, 0.29],
        material: woodWhiteOak,
        parentId: groupId,
        price: 70,
        geometry: { kind: "box", args: [0.55, 1.9, 0.03] },
      }),
      part({
        name: "Right Door",
        type: "cabinet-door",
        position: [0.3, 1.0, 0.29],
        material: woodWhiteOak,
        parentId: groupId,
        price: 70,
        geometry: { kind: "box", args: [0.55, 1.9, 0.03] },
      }),
      part({
        name: "Handle",
        type: "accessory",
        position: [0.05, 1.0, 0.32],
        material: metalBlack,
        parentId: groupId,
        price: 20,
        geometry: { kind: "box", args: [0.02, 0.18, 0.02] },
      }),
    ],
    origin,
  );
}

export function createDiningTableProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodOak = mat("wood-oak");
  const metalBlack = mat("metal-black");
  const groupId = createId("dining-table");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Dining Table",
        type: "group",
        position: [0, 0, 0],
        material: woodOak,
        parentId: null,
        price: 650,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Table Top",
        type: "table-top",
        position: [0, 0.75, 0],
        material: woodOak,
        parentId: groupId,
        price: 420,
        geometry: { kind: "box", args: [1.8, 0.06, 0.9] },
      }),
      ...([
        [-0.75, -0.35],
        [0.75, -0.35],
        [-0.75, 0.35],
        [0.75, 0.35],
      ] as const).map(([x, z]) =>
        part({
          name: "Leg",
          type: "table-leg",
          position: [x, 0.36, z],
          material: metalBlack,
          parentId: groupId,
          price: 55,
          geometry: { kind: "box", args: [0.07, 0.7, 0.07] },
        }),
      ),
    ],
    origin,
  );
}

export function createBookcaseProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const woodWalnut = mat("wood-walnut");
  const groupId = createId("bookcase");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Bookcase",
        type: "group",
        position: [0, 0, 0],
        material: woodWalnut,
        parentId: null,
        price: 420,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Frame",
        type: "cabinet-body",
        position: [0, 0.9, 0],
        material: woodWalnut,
        parentId: groupId,
        price: 220,
        geometry: { kind: "box", args: [0.9, 1.8, 0.32] },
      }),
      part({
        name: "Shelf",
        type: "shelf-board",
        position: [0, 0.45, 0.02],
        material: woodWalnut,
        parentId: groupId,
        price: 50,
        geometry: { kind: "box", args: [0.82, 0.03, 0.28] },
      }),
      part({
        name: "Shelf",
        type: "shelf-board",
        position: [0, 0.9, 0.02],
        material: woodWalnut,
        parentId: groupId,
        price: 50,
        geometry: { kind: "box", args: [0.82, 0.03, 0.28] },
      }),
      part({
        name: "Shelf",
        type: "shelf-board",
        position: [0, 1.35, 0.02],
        material: woodWalnut,
        parentId: groupId,
        price: 50,
        geometry: { kind: "box", args: [0.82, 0.03, 0.28] },
      }),
    ],
    origin,
  );
}

export function createFilingCabinetProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const metalSilver = mat("metal-silver");
  const groupId = createId("filing");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Filing Cabinet",
        type: "group",
        position: [0, 0, 0],
        material: metalSilver,
        parentId: null,
        price: 310,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Body",
        type: "cabinet-body",
        position: [0, 0.55, 0],
        material: metalSilver,
        parentId: groupId,
        price: 220,
        geometry: { kind: "box", args: [0.45, 1.1, 0.55] },
      }),
      part({
        name: "Drawer",
        type: "drawer",
        position: [0, 0.75, 0.26],
        material: metalSilver,
        parentId: groupId,
        price: 45,
        geometry: { kind: "box", args: [0.4, 0.2, 0.06] },
      }),
      part({
        name: "Drawer",
        type: "drawer",
        position: [0, 0.45, 0.26],
        material: metalSilver,
        parentId: groupId,
        price: 45,
        geometry: { kind: "box", args: [0.4, 0.2, 0.06] },
      }),
    ],
    origin,
  );
}

export function createWhiteboardProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const metalBlack = mat("metal-black");
  const board = { color: "#f8fafc", roughness: 0.35, metalness: 0.05 };
  const groupId = createId("whiteboard");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Whiteboard",
        type: "group",
        position: [0, 0, 0],
        material: board,
        parentId: null,
        price: 240,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Board",
        type: "whiteboard",
        position: [0, 1.2, 0],
        material: board,
        parentId: groupId,
        price: 180,
        geometry: { kind: "box", args: [1.6, 1.0, 0.04] },
      }),
      part({
        name: "Tray",
        type: "accessory",
        position: [0, 0.68, 0.04],
        material: metalBlack,
        parentId: groupId,
        price: 60,
        geometry: { kind: "box", args: [1.5, 0.04, 0.08] },
      }),
    ],
    origin,
  );
}

export function createOttomanProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const fabric = { color: "#7c3aed", roughness: 0.85, metalness: 0 };
  const groupId = createId("ottoman");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Ottoman",
        type: "group",
        position: [0, 0, 0],
        material: fabric,
        parentId: null,
        price: 180,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Cushion",
        type: "sofa-cushion",
        position: [0, 0.22, 0],
        material: fabric,
        parentId: groupId,
        price: 180,
        geometry: { kind: "box", args: [0.55, 0.4, 0.55] },
      }),
    ],
    origin,
  );
}

export function createRugProduct(origin: Vector3Tuple = [0, 0, 0]): SceneObject[] {
  const rug = { color: "#b45309", roughness: 0.95, metalness: 0 };
  const groupId = createId("rug");

  return offsetObjects(
    [
      part({
        id: groupId,
        name: "Area Rug",
        type: "group",
        position: [0, 0, 0],
        material: rug,
        parentId: null,
        price: 220,
        geometry: { kind: "box", args: [0.01, 0.01, 0.01] },
      }),
      part({
        name: "Rug",
        type: "rug",
        position: [0, 0.01, 0],
        material: rug,
        parentId: groupId,
        price: 220,
        geometry: { kind: "box", args: [2.2, 0.02, 1.6] },
      }),
    ],
    origin,
  );
}

export function createProduct(
  kind: ProductKind,
  origin?: Vector3Tuple,
): SceneObject[] {
  switch (kind) {
    case "desk":
      return createDeskProduct(origin ?? [0, 0, 0]);
    case "chair":
      return createChairProduct(origin);
    case "cabinet":
      return createCabinetProduct(origin);
    case "monitor":
      return createMonitorProduct(origin);
    case "shelf":
      return createShelfProduct(origin);
    case "lamp":
      return createLampProduct(origin);
    case "plant":
      return createPlantProduct(origin);
    case "sofa":
      return createSofaProduct(origin);
    case "coffee-table":
      return createCoffeeTableProduct(origin);
    case "side-table":
      return createSideTableProduct(origin);
    case "tv-stand":
      return createTvStandProduct(origin);
    case "bed":
      return createBedProduct(origin);
    case "nightstand":
      return createNightstandProduct(origin);
    case "wardrobe":
      return createWardrobeProduct(origin);
    case "dining-table":
      return createDiningTableProduct(origin);
    case "bookcase":
      return createBookcaseProduct(origin);
    case "filing-cabinet":
      return createFilingCabinetProduct(origin);
    case "whiteboard":
      return createWhiteboardProduct(origin);
    case "ottoman":
      return createOttomanProduct(origin);
    case "rug":
      return createRugProduct(origin);
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export type ProductLibraryEntry = {
  kind: ProductKind;
  label: string;
  description: string;
  /** Rooms where this product is suggested. `custom` sees everything. */
  rooms: readonly RoomType[];
};

const ALL_ROOMS: readonly RoomType[] = [
  "office",
  "home-office",
  "living-room",
  "bedroom",
  "studio",
  "custom",
];

export const PRODUCT_LIBRARY: readonly ProductLibraryEntry[] = [
  { kind: "desk", label: "Desk", description: "Modular workstation", rooms: ["office", "home-office", "studio", "custom"] },
  { kind: "chair", label: "Chair", description: "Ergonomic seat", rooms: ["office", "home-office", "studio", "custom"] },
  { kind: "monitor", label: "Monitor", description: "Standalone display", rooms: ["office", "home-office", "studio", "custom"] },
  { kind: "filing-cabinet", label: "Filing Cabinet", description: "Office storage", rooms: ["office", "home-office", "custom"] },
  { kind: "whiteboard", label: "Whiteboard", description: "Meeting board", rooms: ["office", "studio", "custom"] },
  { kind: "bookcase", label: "Bookcase", description: "Tall shelving", rooms: ["office", "home-office", "living-room", "studio", "custom"] },
  { kind: "cabinet", label: "Cabinet", description: "Storage unit", rooms: ["office", "home-office", "bedroom", "custom"] },
  { kind: "shelf", label: "Shelf", description: "Open shelving", rooms: ALL_ROOMS },
  { kind: "lamp", label: "Lamp", description: "Floor lamp", rooms: ALL_ROOMS },
  { kind: "plant", label: "Plant", description: "Decorative plant", rooms: ALL_ROOMS },
  { kind: "sofa", label: "Sofa", description: "Living sofa", rooms: ["living-room", "studio", "custom"] },
  { kind: "coffee-table", label: "Coffee Table", description: "Center table", rooms: ["living-room", "studio", "custom"] },
  { kind: "side-table", label: "Side Table", description: "Accent table", rooms: ["living-room", "bedroom", "custom"] },
  { kind: "tv-stand", label: "TV Stand", description: "Console + screen", rooms: ["living-room", "studio", "custom"] },
  { kind: "ottoman", label: "Ottoman", description: "Footrest / seat", rooms: ["living-room", "bedroom", "custom"] },
  { kind: "rug", label: "Rug", description: "Area rug", rooms: ["living-room", "bedroom", "studio", "custom"] },
  { kind: "bed", label: "Bed", description: "Queen bed", rooms: ["bedroom", "custom"] },
  { kind: "nightstand", label: "Nightstand", description: "Bedside table", rooms: ["bedroom", "custom"] },
  { kind: "wardrobe", label: "Wardrobe", description: "Clothing storage", rooms: ["bedroom", "custom"] },
  { kind: "dining-table", label: "Dining Table", description: "Eat-in table", rooms: ["studio", "living-room", "custom"] },
] as const;

export function getProductsForRoom(roomType: RoomType): ProductLibraryEntry[] {
  if (roomType === "custom") {
    return [...PRODUCT_LIBRARY];
  }

  return PRODUCT_LIBRARY.filter((product) => product.rooms.includes(roomType));
}
