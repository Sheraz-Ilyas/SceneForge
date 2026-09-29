"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { InstancedMesh, Object3D } from "three";

import { useEditorStore } from "@/store/editorStore";

const dummy = new Object3D();

/**
 * Performance lab stress geometry.
 *
 * Unoptimized: N independent Mesh objects (N draw calls for this set).
 * Instanced: one InstancedMesh (typically 1 draw call for the set).
 *
 * Lab objects are intentionally outside product/selection state.
 */
export function PerformanceLab() {
  const labCount = useEditorStore((state) => state.labCount);
  const labMode = useEditorStore((state) => state.labMode);

  if (labCount === 0) {
    return null;
  }

  if (labMode === "instanced") {
    return <InstancedLab count={labCount} />;
  }

  return <UnoptimizedLab count={labCount} />;
}

function UnoptimizedLab({ count }: { count: number }) {
  const items = useMemo(() => {
    return Array.from({ length: count }, (_, index) => {
      const col = index % 40;
      const row = Math.floor(index / 40);
      return {
        key: `lab-${index}`,
        position: [col * 0.35 - 7, 0.12, row * 0.35 + 3] as [
          number,
          number,
          number,
        ],
      };
    });
  }, [count]);

  return (
    <group name="lab-unoptimized">
      {items.map((item) => (
        <mesh key={item.key} position={item.position} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.6} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

function InstancedLab({ count }: { count: number }) {
  const meshRef = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    for (let index = 0; index < count; index += 1) {
      const col = index % 40;
      const row = Math.floor(index / 40);
      dummy.position.set(col * 0.35 - 7, 0.12, row * 0.35 + 3);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      castShadow
      name="lab-instanced"
    >
      <boxGeometry args={[0.2, 0.2, 0.2]} />
      <meshStandardMaterial color="#34d399" roughness={0.55} metalness={0.15} />
    </instancedMesh>
  );
}
