"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";

import { CameraController } from "@/components/scene/CameraController";
import { LodDemo } from "@/components/scene/LodDemo";
import { PerformanceLab } from "@/components/scene/PerformanceLab";
import { PerformanceSampler } from "@/components/scene/PerformanceSampler";
import { RoomEnvironment } from "@/components/scene/RoomEnvironment";
import { SceneLighting } from "@/components/scene/SceneLighting";
import { SceneObjects } from "@/components/scene/SceneObjects";
import {
  DEFAULT_CAMERA_FOV,
  DEFAULT_CAMERA_POSITION,
  DEFAULT_CONTROLS_TARGET,
} from "@/constants/scene";
import { getQualitySettings, useEditorStore } from "@/store/editorStore";
import { useSceneStore } from "@/store/sceneStore";

/**
 * Reusable R3F canvas for the editor.
 * Quality mode drives DPR, shadows, antialias, and fog.
 */
export function SceneCanvas() {
  const clearSelection = useSceneStore((state) => state.clearSelection);
  const isTransforming = useSceneStore((state) => state.isTransforming);
  const room = useSceneStore((state) => state.room);
  const quality = useEditorStore((state) => state.quality);
  const naturalLight = useEditorStore((state) => state.naturalLight);
  const settings = getQualitySettings(quality);

  const span = Math.max(room.width, room.depth);
  const fogNear = span * 1.2;
  const fogFar = span * 3.5;
  const maxDistance = Math.max(18, span * 2.5);
  const background = naturalLight ? "#87a8c7" : "#0f1115";
  const fogColor = naturalLight ? "#9bb4cc" : "#0f1115";

  return (
    <div className="relative h-full w-full bg-[#0f1115]" data-sceneforge-canvas>
      <Canvas
        key={`${quality}-${naturalLight ? "day" : "night"}`}
        shadows={settings.shadows}
        dpr={settings.dpr}
        gl={{
          antialias: settings.antialias,
          alpha: false,
          preserveDrawingBuffer: true,
        }}
        camera={{
          position: DEFAULT_CAMERA_POSITION,
          fov: DEFAULT_CAMERA_FOV,
          near: 0.1,
          far: 200,
        }}
        onPointerMissed={() => {
          if (isTransforming) {
            return;
          }

          clearSelection();
        }}
      >
        <color attach="background" args={[background]} />
        {settings.showFog ? (
          <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
        ) : null}

        <Suspense fallback={null}>
          <SceneLighting />
          <RoomEnvironment />
          <SceneObjects />
          <PerformanceLab />
          <LodDemo />
          <CameraController />
          <PerformanceSampler />
        </Suspense>

        <OrbitControls
          makeDefault
          enabled={!isTransforming}
          target={DEFAULT_CONTROLS_TARGET}
          enableDamping
          dampingFactor={0.08}
          minDistance={1.2}
          maxDistance={maxDistance}
          maxPolarAngle={Math.PI / 2.02}
        />
      </Canvas>
    </div>
  );
}
