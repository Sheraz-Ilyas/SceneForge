"use client";

import { TransformControls } from "@react-three/drei";
import { useCallback, useState } from "react";
import type { Group } from "three";

import { SelectableMesh } from "@/components/scene/SelectableMesh";
import { findRootId } from "@/lib/hierarchy";
import { useSceneStore } from "@/store/sceneStore";
import type { SceneObject, Vector3Tuple } from "@/types/scene";

/** Maps application scene objects into a parented R3F scene graph. */
export function SceneObjects() {
  const objects = useSceneStore((state) => state.objects);
  const roots = objects.filter((object) => object.parentId === null);

  return (
    <group name="scene-objects">
      {roots.map((object) => (
        <SceneNode key={object.id} object={object} objects={objects} />
      ))}
    </group>
  );
}

type SceneNodeProps = {
  object: SceneObject;
  objects: SceneObject[];
};

function SceneNode({ object, objects }: SceneNodeProps) {
  const children = objects.filter((item) => item.parentId === object.id);

  if (!object.visible) {
    return null;
  }

  if (object.type === "group") {
    return (
      <ProductGroup object={object} objects={objects}>
        {children.map((child) => (
          <SceneNode key={child.id} object={child} objects={objects} />
        ))}
      </ProductGroup>
    );
  }

  return (
    <>
      <SelectableMesh object={object} />
      {children.map((child) => (
        <SceneNode key={child.id} object={child} objects={objects} />
      ))}
    </>
  );
}

type ProductGroupProps = {
  object: SceneObject;
  objects: SceneObject[];
  children: React.ReactNode;
};

/**
 * Root product group: children move with the parent.
 * Transform gizmo attaches here whenever any part of this product is selected.
 */
function ProductGroup({ object, objects, children }: ProductGroupProps) {
  const [group, setGroup] = useState<Group | null>(null);
  const selectedId = useSceneStore((state) => state.selectedId);
  const tool = useSceneStore((state) => state.tool);
  const isTransforming = useSceneStore((state) => state.isTransforming);
  const updateTransform = useSceneStore((state) => state.updateTransform);
  const setTransforming = useSceneStore((state) => state.setTransforming);

  const rootOfSelection =
    selectedId !== null ? findRootId(objects, selectedId) : null;
  const isProductSelected = rootOfSelection === object.id;
  const showGizmo =
    isProductSelected && tool !== "select" && !object.locked && group !== null;

  const driveFromStore = !(isProductSelected && isTransforming);

  const commitTransform = useCallback(() => {
    if (!group) {
      return;
    }

    const position: Vector3Tuple = [
      group.position.x,
      group.position.y,
      group.position.z,
    ];
    const rotation: Vector3Tuple = [
      group.rotation.x,
      group.rotation.y,
      group.rotation.z,
    ];
    const scale: Vector3Tuple = [group.scale.x, group.scale.y, group.scale.z];

    updateTransform(object.id, { position, rotation, scale });
  }, [group, object.id, updateTransform]);

  return (
    <>
      <group
        ref={setGroup}
        name={object.id}
        position={driveFromStore ? object.position : undefined}
        rotation={driveFromStore ? object.rotation : undefined}
        scale={driveFromStore ? object.scale : undefined}
        userData={{ sceneObjectId: object.id }}
      >
        {children}
      </group>

      {showGizmo && group ? (
        <TransformControls
          object={group}
          mode={
            tool === "translate"
              ? "translate"
              : tool === "rotate"
                ? "rotate"
                : "scale"
          }
          size={0.85}
          onMouseDown={() => setTransforming(true)}
          onMouseUp={() => {
            commitTransform();
            setTransforming(false);
          }}
        />
      ) : null}
    </>
  );
}
