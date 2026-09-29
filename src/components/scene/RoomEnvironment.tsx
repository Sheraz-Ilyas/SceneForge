"use client";

import { Grid } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { DoubleSide } from "three";

import { GRID_CELL_SIZE, GRID_SECTION_SIZE } from "@/constants/scene";
import { useSceneStore } from "@/store/sceneStore";

const WALL_THICKNESS = 0.08;

/**
 * Room workspace: sized floor, optional walls/ceiling, and an editor grid.
 * Dimensions come from application room state (meters).
 */
export function RoomEnvironment() {
  const room = useSceneStore((state) => state.room);
  const clearSelection = useSceneStore((state) => state.clearSelection);
  const isTransforming = useSceneStore((state) => state.isTransforming);

  const { width, depth, height, floorColor, wallColor, showCeiling, showFrontWall } =
    room;

  const handleEmptyPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0 || isTransforming) {
      return;
    }

    event.stopPropagation();
    clearSelection();
  };

  const halfW = width / 2;
  const halfD = depth / 2;
  const wallY = height / 2;

  return (
    <group name="room-environment">
      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerDown={handleEmptyPointerDown}
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color={floorColor}
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      <Grid
        args={[width, depth]}
        cellSize={GRID_CELL_SIZE}
        cellThickness={0.55}
        cellColor="#00000033"
        sectionSize={GRID_SECTION_SIZE}
        sectionThickness={1}
        sectionColor="#00000055"
        fadeDistance={Math.max(width, depth) * 1.4}
        fadeStrength={1}
        infiniteGrid={false}
        position={[0, 0.01, 0]}
        onPointerDown={handleEmptyPointerDown}
      />

      {/* Back wall (-Z) */}
      <mesh
        position={[0, wallY, -halfD - WALL_THICKNESS / 2]}
        castShadow
        receiveShadow
        onPointerDown={handleEmptyPointerDown}
      >
        <boxGeometry args={[width + WALL_THICKNESS * 2, height, WALL_THICKNESS]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.92}
          metalness={0}
          side={DoubleSide}
        />
      </mesh>

      {/* Left wall (-X) */}
      <mesh
        position={[-halfW - WALL_THICKNESS / 2, wallY, 0]}
        castShadow
        receiveShadow
        onPointerDown={handleEmptyPointerDown}
      >
        <boxGeometry args={[WALL_THICKNESS, height, depth]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.92}
          metalness={0}
          side={DoubleSide}
        />
      </mesh>

      {/* Right wall (+X) */}
      <mesh
        position={[halfW + WALL_THICKNESS / 2, wallY, 0]}
        castShadow
        receiveShadow
        onPointerDown={handleEmptyPointerDown}
      >
        <boxGeometry args={[WALL_THICKNESS, height, depth]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.92}
          metalness={0}
          side={DoubleSide}
        />
      </mesh>

      {/* Front wall (+Z) — optional, often hidden for viewing */}
      {showFrontWall ? (
        <mesh
          position={[0, wallY, halfD + WALL_THICKNESS / 2]}
          castShadow
          receiveShadow
          onPointerDown={handleEmptyPointerDown}
        >
          <boxGeometry
            args={[width + WALL_THICKNESS * 2, height, WALL_THICKNESS]}
          />
          <meshStandardMaterial
            color={wallColor}
            roughness={0.92}
            metalness={0}
            side={DoubleSide}
          />
        </mesh>
      ) : null}

      {showCeiling ? (
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, height, 0]}
          onPointerDown={handleEmptyPointerDown}
        >
          <planeGeometry args={[width, depth]} />
          <meshStandardMaterial
            color="#f8fafc"
            roughness={0.95}
            metalness={0}
            side={DoubleSide}
          />
        </mesh>
      ) : null}

      {/* Dimension markers at floor corners (subtle) */}
      <mesh position={[-halfW, 0.02, -halfD]}>
        <boxGeometry args={[0.08, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[halfW, 0.02, -halfD]}>
        <boxGeometry args={[0.08, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-halfW, 0.02, halfD]}>
        <boxGeometry args={[0.08, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[halfW, 0.02, halfD]}>
        <boxGeometry args={[0.08, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    </group>
  );
}
