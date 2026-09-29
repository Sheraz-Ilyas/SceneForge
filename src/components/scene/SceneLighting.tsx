"use client";

import { getQualitySettings, useEditorStore } from "@/store/editorStore";

/**
 * Scene lighting with an optional natural daylight pass.
 * Natural light on  → sun directional + sky/ground hemi fill (daytime).
 * Natural light off → dimmer indoor artificial fill only.
 */
export function SceneLighting() {
  const quality = useEditorStore((state) => state.quality);
  const naturalLight = useEditorStore((state) => state.naturalLight);
  const settings = getQualitySettings(quality);

  if (naturalLight) {
    return (
      <>
        {/* Soft sky / ground bounce */}
        <hemisphereLight args={["#c9e6ff", "#8b7355", 0.55]} />
        <ambientLight intensity={0.28} color="#fff7ed" />
        {/* Sun */}
        <directionalLight
          castShadow={settings.shadows}
          position={[8, 14, 6]}
          intensity={1.45}
          color="#fff1c9"
          shadow-mapSize-width={settings.shadowMapSize}
          shadow-mapSize-height={settings.shadowMapSize}
          shadow-camera-far={50}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0002}
        />
        {/* Cool sky fill opposite the sun */}
        <directionalLight
          position={[-6, 5, -4]}
          intensity={0.35}
          color="#9ec5ff"
        />
      </>
    );
  }

  return (
    <>
      <ambientLight intensity={0.22} color="#94a3b8" />
      <directionalLight
        castShadow={settings.shadows}
        position={[3, 5, 2]}
        intensity={0.35}
        color="#e2e8f0"
        shadow-mapSize-width={settings.shadowMapSize}
        shadow-mapSize-height={settings.shadowMapSize}
        shadow-camera-far={40}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0002}
      />
      <pointLight position={[0, 2.2, 0]} intensity={0.45} color="#fde68a" distance={12} />
    </>
  );
}
