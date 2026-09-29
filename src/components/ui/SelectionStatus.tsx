"use client";

import { useEditorStore } from "@/store/editorStore";
import { useSceneStore } from "@/store/sceneStore";

/** Compact status strip for selection / active tool. */
export function SelectionStatus() {
  const selectedId = useSceneStore((state) => state.selectedId);
  const hoveredId = useSceneStore((state) => state.hoveredId);
  const tool = useSceneStore((state) => state.tool);
  const objects = useSceneStore((state) => state.objects);
  const room = useSceneStore((state) => state.room);
  const naturalLight = useEditorStore((state) => state.naturalLight);

  const selected = objects.find((object) => object.id === selectedId);
  const hovered = objects.find((object) => object.id === hoveredId);

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 bg-[#0b0d11] px-4 py-2 text-xs text-slate-300">
      <StatusChip
        label="Room"
        value={`${room.name} ${room.width}×${room.depth}×${room.height}m`}
      />
      <StatusChip label="Light" value={naturalLight ? "Natural" : "Indoor"} />
      <StatusChip label="Tool" value={toolLabel(tool)} />
      <StatusChip label="Selected" value={selected ? selected.name : "None"} />
      <StatusChip label="Hovered" value={hovered ? hovered.name : "None"} />
      <span className="text-slate-500">
        Pick a room · set size · toggle natural light · add products
      </span>
    </div>
  );
}

type StatusChipProps = {
  label: string;
  value: string;
};

function StatusChip({ label, value }: StatusChipProps) {
  return (
    <div className="rounded border border-slate-700/80 bg-slate-950/80 px-2.5 py-1">
      <span className="text-slate-500">{label} </span>
      <span className="font-medium text-slate-100">{value}</span>
    </div>
  );
}

function toolLabel(tool: string): string {
  switch (tool) {
    case "translate":
      return "Move";
    case "rotate":
      return "Rotate";
    case "scale":
      return "Scale";
    default:
      return "Select";
  }
}
