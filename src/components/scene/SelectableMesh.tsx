"use client";

import { TransformControls } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useCallback, useState } from "react";
import type { Mesh } from "three";

import {
  HOVER_EMISSIVE,
  HOVER_EMISSIVE_INTENSITY,
  SELECTION_EMISSIVE,
  SELECTION_EMISSIVE_INTENSITY,
} from "@/constants/scene";
import { findRootId } from "@/lib/hierarchy";
import { useSceneStore } from "@/store/sceneStore";
import type { SceneObject, Vector3Tuple } from "@/types/scene";

type SelectableMeshProps = {
  object: SceneObject;
};

/**
 * Renders a single scene object as a primitive mesh with R3F pointer events.
 * Clicks select the product root so multi-part items (sofa, desk, …) move together.
 * Standalone meshes (no parent group) still get their own TransformControls.
 */
export function SelectableMesh({ object }: SelectableMeshProps) {
  const [mesh, setMesh] = useState<Mesh | null>(null);

  const selectedId = useSceneStore((state) => state.selectedId);
  const hoveredId = useSceneStore((state) => state.hoveredId);
  const objects = useSceneStore((state) => state.objects);
  const tool = useSceneStore((state) => state.tool);
  const isTransforming = useSceneStore((state) => state.isTransforming);
  const select = useSceneStore((state) => state.select);
  const hover = useSceneStore((state) => state.hover);
  const updateTransform = useSceneStore((state) => state.updateTransform);
  const setTransforming = useSceneStore((state) => state.setTransforming);

  const productRootId = findRootId(objects, object.id) ?? object.id;
  const selectedRootId =
    selectedId !== null ? findRootId(objects, selectedId) : null;
  const hoveredRootId =
    hoveredId !== null ? findRootId(objects, hoveredId) : null;

  // Highlight whole product when any part (or the root) is selected / hovered.
  const isSelected = selectedRootId === productRootId;
  const isHovered = !isSelected && hoveredRootId === productRootId;

  // Only ungrouped meshes own a gizmo; grouped products transform via ProductGroup.
  const isStandalone = object.parentId === null;
  const showGizmo =
    isStandalone &&
    selectedId === object.id &&
    tool !== "select" &&
    !object.locked &&
    mesh !== null;

  const driveFromStore = !(showGizmo && isTransforming);

  const emissive = isSelected
    ? SELECTION_EMISSIVE
    : isHovered
      ? HOVER_EMISSIVE
      : "#000000";

  const emissiveIntensity = isSelected
    ? SELECTION_EMISSIVE_INTENSITY
    : isHovered
      ? HOVER_EMISSIVE_INTENSITY
      : 0;

  const commitTransform = useCallback(() => {
    if (!mesh) {
      return;
    }

    const position: Vector3Tuple = [
      mesh.position.x,
      mesh.position.y,
      mesh.position.z,
    ];
    const rotation: Vector3Tuple = [
      mesh.rotation.x,
      mesh.rotation.y,
      mesh.rotation.z,
    ];
    const scale: Vector3Tuple = [mesh.scale.x, mesh.scale.y, mesh.scale.z];

    updateTransform(object.id, { position, rotation, scale });
  }, [mesh, object.id, updateTransform]);

  if (!object.visible || object.type === "group") {
    return null;
  }

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    hover(object.id);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    hover(null);
    document.body.style.cursor = "default";
  };

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) {
      return;
    }

    event.stopPropagation();
    // Always select the product root so transform moves every part together.
    select(productRootId);
  };

  return (
    <>
      <mesh
        ref={setMesh}
        name={object.id}
        position={driveFromStore ? object.position : undefined}
        rotation={driveFromStore ? object.rotation : undefined}
        scale={driveFromStore ? object.scale : undefined}
        castShadow
        receiveShadow
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        userData={{ sceneObjectId: object.id, productRootId }}
      >
        {object.geometry.kind === "box" ? (
          <boxGeometry args={object.geometry.args} />
        ) : object.geometry.kind === "cylinder" ? (
          <cylinderGeometry args={object.geometry.args} />
        ) : (
          <sphereGeometry args={object.geometry.args} />
        )}
        <meshStandardMaterial
          color={object.material.color}
          roughness={object.material.roughness}
          metalness={object.material.metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {showGizmo ? (
        <TransformControls
          object={mesh}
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
