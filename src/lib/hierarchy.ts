import { createId } from "@/lib/createId";
import type { SceneObject, Vector3Tuple } from "@/types/scene";

export type HierarchyNode = {
  object: SceneObject;
  children: HierarchyNode[];
};

/** Build a forest of hierarchy nodes from a flat parentId list. */
export function buildHierarchy(objects: SceneObject[]): HierarchyNode[] {
  const byParent = new Map<string | null, SceneObject[]>();

  for (const object of objects) {
    const key = object.parentId;
    const list = byParent.get(key) ?? [];
    list.push(object);
    byParent.set(key, list);
  }

  const build = (parentId: string | null): HierarchyNode[] => {
    const children = byParent.get(parentId) ?? [];
    return children.map((object) => ({
      object,
      children: build(object.id),
    }));
  };

  return build(null);
}

export function getDescendantIds(
  objects: SceneObject[],
  rootId: string,
): string[] {
  const ids: string[] = [];
  const visit = (id: string) => {
    for (const object of objects) {
      if (object.parentId === id) {
        ids.push(object.id);
        visit(object.id);
      }
    }
  };
  visit(rootId);
  return ids;
}

/** Walk parentId chain until the product root (parentId === null). */
export function findRootId(
  objects: SceneObject[],
  id: string,
): string | null {
  let current = objects.find((object) => object.id === id);
  if (!current) {
    return null;
  }

  while (current.parentId) {
    const parent = objects.find((object) => object.id === current!.parentId);
    if (!parent) {
      break;
    }
    current = parent;
  }

  return current.id;
}

/** Deep-clone a subtree (root + descendants) with fresh IDs and optional root offset. */
export function duplicateSubtree(
  objects: SceneObject[],
  rootId: string,
  offset: Vector3Tuple = [0.4, 0, 0.4],
): SceneObject[] {
  const root = objects.find((object) => object.id === rootId);
  if (!root) {
    return [];
  }

  const descendantIds = getDescendantIds(objects, rootId);
  const subset = objects.filter(
    (object) => object.id === rootId || descendantIds.includes(object.id),
  );

  const idMap = new Map<string, string>();
  for (const object of subset) {
    idMap.set(object.id, createId(object.type));
  }

  return subset.map((object) => {
    const nextId = idMap.get(object.id)!;
    const nextParent =
      object.parentId === null
        ? null
        : (idMap.get(object.parentId) ?? object.parentId);

    const isRoot = object.id === rootId;

    return {
      ...structuredClone(object),
      id: nextId,
      parentId: nextParent,
      name: isRoot ? `${object.name} Copy` : object.name,
      position: isRoot
        ? ([
            object.position[0] + offset[0],
            object.position[1] + offset[1],
            object.position[2] + offset[2],
          ] as Vector3Tuple)
        : object.position,
    };
  });
}
