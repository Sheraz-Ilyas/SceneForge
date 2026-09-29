"use client";

import { Center, useGLTF } from "@react-three/drei";
import { Component, type ErrorInfo, type ReactNode, Suspense } from "react";

type GltfModelProps = {
  url: string;
  position?: [number, number, number];
  scale?: number;
};

/**
 * Optional GLB/GLTF product loader (Milestone 18).
 * Place optimized models under /public/models and pass their public URL.
 * Failures fall back to a primitive placeholder via ErrorBoundary.
 */
export function GltfModel({ url, position = [0, 0, 0], scale = 1 }: GltfModelProps) {
  return (
    <GltfErrorBoundary fallback={<PlaceholderMesh position={position} />}>
      <Suspense fallback={<PlaceholderMesh position={position} />}>
        <LoadedGltf url={url} position={position} scale={scale} />
      </Suspense>
    </GltfErrorBoundary>
  );
}

function LoadedGltf({ url, position, scale }: Required<GltfModelProps>) {
  const { scene } = useGLTF(url);
  const cloned = scene.clone(true);

  return (
    <group position={position} scale={scale}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  );
}

function PlaceholderMesh({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[0.4, 0.4, 0.4]} />
      <meshStandardMaterial color="#64748b" wireframe />
    </mesh>
  );
}

type BoundaryProps = {
  fallback: ReactNode;
  children: ReactNode;
};

type BoundaryState = {
  hasError: boolean;
};

class GltfErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[SceneForge] GLB load failed", error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}
