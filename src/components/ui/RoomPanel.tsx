"use client";

import {
  ROOM_PRESETS,
  ROOM_SIZE_LIMITS,
  createRoomFromPreset,
} from "@/constants/rooms";
import { NumberField } from "@/components/ui/NumberField";
import { useEditorStore } from "@/store/editorStore";
import { useSceneStore } from "@/store/sceneStore";
import type { RoomType } from "@/types/scene";

/** Pick a room workspace and edit its metric dimensions / finishes. */
export function RoomPanel() {
  const room = useSceneStore((state) => state.room);
  const setRoomType = useSceneStore((state) => state.setRoomType);
  const updateRoomSize = useSceneStore((state) => state.updateRoomSize);
  const updateRoomAppearance = useSceneStore(
    (state) => state.updateRoomAppearance,
  );
  const naturalLight = useEditorStore((state) => state.naturalLight);
  const toggleNaturalLight = useEditorStore((state) => state.toggleNaturalLight);

  return (
    <section className="border-b border-slate-800 px-3 py-3">
      <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Room / Workspace
      </h2>

      <div className="mb-3 grid grid-cols-2 gap-1.5">
        {ROOM_PRESETS.map((preset) => {
          const active = room.type === preset.type;
          return (
            <button
              key={preset.type}
              type="button"
              title={preset.description}
              onClick={() => setRoomType(preset.type)}
              className={`rounded border px-2 py-1.5 text-left text-[11px] transition ${
                active
                  ? "border-sky-500/70 bg-sky-500/10 text-sky-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
              }`}
            >
              <span className="block font-medium">{preset.label}</span>
              <span className="mt-0.5 block text-[10px] text-slate-500">
                {preset.defaults.width}×{preset.defaults.depth}m
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-2 text-[11px] text-slate-400">
        Size (meters) · {room.width} × {room.depth} × {room.height} H
      </p>

      <div className="mb-3 grid grid-cols-3 gap-2">
        <NumberField
          label="Width"
          value={room.width}
          min={ROOM_SIZE_LIMITS.width.min}
          max={ROOM_SIZE_LIMITS.width.max}
          step={ROOM_SIZE_LIMITS.width.step}
          onChange={(width) => updateRoomSize({ width })}
        />
        <NumberField
          label="Depth"
          value={room.depth}
          min={ROOM_SIZE_LIMITS.depth.min}
          max={ROOM_SIZE_LIMITS.depth.max}
          step={ROOM_SIZE_LIMITS.depth.step}
          onChange={(depth) => updateRoomSize({ depth })}
        />
        <NumberField
          label="Height"
          value={room.height}
          min={ROOM_SIZE_LIMITS.height.min}
          max={ROOM_SIZE_LIMITS.height.max}
          step={ROOM_SIZE_LIMITS.height.step}
          onChange={(height) => updateRoomSize({ height })}
        />
      </div>

      <div className="mb-2 grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[11px] text-slate-400">
          <span className="uppercase tracking-wider">Floor</span>
          <input
            type="color"
            value={room.floorColor}
            onChange={(event) =>
              updateRoomAppearance({ floorColor: event.target.value })
            }
            className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-slate-950"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-400">
          <span className="uppercase tracking-wider">Walls</span>
          <input
            type="color"
            value={room.wallColor}
            onChange={(event) =>
              updateRoomAppearance({ wallColor: event.target.value })
            }
            className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-slate-950"
          />
        </label>
      </div>

      <div className="mb-2 flex gap-2">
        <ToggleChip
          label="Natural light"
          active={naturalLight}
          onClick={() => toggleNaturalLight()}
        />
      </div>

      <div className="flex gap-2">
        <ToggleChip
          label="Front wall"
          active={room.showFrontWall}
          onClick={() =>
            updateRoomAppearance({ showFrontWall: !room.showFrontWall })
          }
        />
        <ToggleChip
          label="Ceiling"
          active={room.showCeiling}
          onClick={() =>
            updateRoomAppearance({ showCeiling: !room.showCeiling })
          }
        />
      </div>

      {room.type !== "custom" ? (
        <button
          type="button"
          className="mt-2 text-[11px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
          onClick={() => {
            const preset = createRoomFromPreset(room.type as RoomType);
            updateRoomSize({
              width: preset.width,
              depth: preset.depth,
              height: preset.height,
            });
          }}
        >
          Reset size to {room.name} defaults
        </button>
      ) : null}
    </section>
  );
}

type ToggleChipProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

function ToggleChip({ label, active, onClick }: ToggleChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded border px-2 py-1.5 text-[11px] transition ${
        active
          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
          : "border-slate-700 bg-slate-950 text-slate-400"
      }`}
    >
      {label}: {active ? "On" : "Off"}
    </button>
  );
}
