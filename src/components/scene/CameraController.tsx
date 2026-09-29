"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Box3, MathUtils, Object3D, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import {
  DEFAULT_CAMERA_POSITION,
} from "@/constants/scene";
import { useSceneStore } from "@/store/sceneStore";
import type { CameraPreset, RoomConfig } from "@/types/scene";

type CameraGoal = {
  position: Vector3;
  target: Vector3;
};

/**
 * Smoothly animates the default camera / OrbitControls target.
 * Preset framing scales with the active room size.
 */
export function CameraController() {
  const { camera, scene, controls } = useThree();
  const orbit = controls as OrbitControlsImpl | null;
  const cameraRequest = useSceneStore((state) => state.cameraRequest);
  const clearCameraRequest = useSceneStore((state) => state.clearCameraRequest);
  const objects = useSceneStore((state) => state.objects);
  const room = useSceneStore((state) => state.room);

  const goalRef = useRef<CameraGoal | null>(null);
  const animatingRef = useRef(false);

  useEffect(() => {
    if (!cameraRequest) {
      return;
    }

    let goal: CameraGoal | null = null;

    if (cameraRequest.kind === "preset") {
      goal = goalFromPreset(cameraRequest.preset, room);
    } else {
      const object = objects.find((item) => item.id === cameraRequest.objectId);
      const object3d = scene.getObjectByName(cameraRequest.objectId);
      if (object3d) {
        goal = goalFromObject(object3d);
      } else if (object) {
        goal = {
          position: new Vector3(
            object.position[0] + 2.5,
            object.position[1] + 1.8,
            object.position[2] + 2.5,
          ),
          target: new Vector3(...object.position),
        };
      }
    }

    if (goal) {
      goalRef.current = goal;
      animatingRef.current = true;
    }

    clearCameraRequest();
  }, [cameraRequest, clearCameraRequest, objects, room, scene]);

  useFrame((_, delta) => {
    if (!animatingRef.current || !goalRef.current) {
      return;
    }

    const goal = goalRef.current;
    const alpha = 1 - Math.exp(-delta * 6);

    camera.position.lerp(goal.position, alpha);

    if (orbit) {
      orbit.target.lerp(goal.target, alpha);
      orbit.update();
    } else {
      camera.lookAt(goal.target);
    }

    const positionDone = camera.position.distanceTo(goal.position) < 0.01;
    const targetDone = orbit
      ? orbit.target.distanceTo(goal.target) < 0.01
      : true;

    if (positionDone && targetDone) {
      camera.position.copy(goal.position);
      if (orbit) {
        orbit.target.copy(goal.target);
        orbit.update();
      }
      animatingRef.current = false;
      goalRef.current = null;
    }
  });

  return null;
}

function roomTarget(room: RoomConfig): Vector3 {
  return new Vector3(0, Math.min(room.height * 0.35, 1.2), 0);
}

function roomDistance(room: RoomConfig): number {
  return Math.max(room.width, room.depth) * 0.85 + 2.2;
}

function goalFromPreset(preset: CameraPreset, room: RoomConfig): CameraGoal {
  const target = roomTarget(room);

  if (preset === "reset") {
    const distance = roomDistance(room);
    return {
      position: new Vector3(
        distance * 0.65,
        Math.max(DEFAULT_CAMERA_POSITION[1], room.height * 0.55),
        distance * 0.8,
      ),
      target,
    };
  }

  return {
    position: presetPosition(preset, target, roomDistance(room), room.height),
    target,
  };
}

function presetPosition(
  preset: Exclude<CameraPreset, "reset">,
  target: Vector3,
  distance: number,
  roomHeight: number,
): Vector3 {
  const eyeY = target.y + Math.min(roomHeight * 0.25, 1.4);

  switch (preset) {
    case "front":
      return new Vector3(target.x, eyeY, target.z + distance);
    case "back":
      return new Vector3(target.x, eyeY, target.z - distance);
    case "left":
      return new Vector3(target.x - distance, eyeY, target.z);
    case "right":
      return new Vector3(target.x + distance, eyeY, target.z);
    case "top":
      return new Vector3(target.x, distance + roomHeight * 0.2, target.z + 0.01);
    default: {
      const _exhaustive: never = preset;
      return _exhaustive;
    }
  }
}

function goalFromObject(object3d: Object3D): CameraGoal {
  const box = new Box3().setFromObject(object3d);
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);

  const radius = Math.max(size.x, size.y, size.z, 0.4);
  const distance = MathUtils.clamp(radius * 3.2, 1.8, 12);

  return {
    position: new Vector3(
      center.x + distance * 0.75,
      center.y + distance * 0.55,
      center.z + distance * 0.75,
    ),
    target: center.clone(),
  };
}
