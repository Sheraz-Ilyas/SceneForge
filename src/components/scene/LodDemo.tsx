"use client";

import { Detailed } from "@react-three/drei";

import { useEditorStore } from "@/store/editorStore";

/**
 * Simple LOD experiment (Milestone 22).
 * Near: high-detail icosahedron · Mid: medium · Far: low-detail box proxy.
 * Drei Detailed swaps children by camera distance.
 */
export function LodDemo() {
  const showLodDemo = useEditorStore((state) => state.showLodDemo);

  if (!showLodDemo) {
    return null;
  }

  return (
    <group name="lod-demo" position={[2.2, 0.6, 2.2]}>
      <Detailed distances={[0, 4, 9]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.45, 3]} />
          <meshStandardMaterial color="#a78bfa" roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh castShadow>
          <icosahedronGeometry args={[0.45, 1]} />
          <meshStandardMaterial color="#8b5cf6" roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[0.7, 0.7, 0.7]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.6} metalness={0.1} />
        </mesh>
      </Detailed>
    </group>
  );
}
