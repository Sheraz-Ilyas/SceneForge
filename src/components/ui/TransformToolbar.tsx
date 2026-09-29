"use client";

import { TRANSFORM_TOOLS, type TransformTool } from "@/constants/scene";
import { useSceneStore } from "@/store/sceneStore";

/** Select / Move / Rotate / Scale toolbar (Milestone 9). */
export function TransformToolbar() {
  const tool = useSceneStore((state) => state.tool);
  const setTool = useSceneStore((state) => state.setTool);
  const selected = useSceneStore((state) =>
    state.selectedId
      ? state.objects.find((item) => item.id === state.selectedId)
      : undefined,
  );

  return (
    <div className="flex items-center gap-1">
      {TRANSFORM_TOOLS.map((item) => (
        <ToolButton
          key={item.id}
          tool={item.id}
          label={item.label}
          hint={item.hint}
          active={tool === item.id}
          onClick={() => setTool(item.id)}
        />
      ))}
      {selected?.locked && tool !== "select" ? (
        <span className="ml-2 hidden text-[11px] text-amber-500/90 sm:inline">
          Locked — transform gizmo disabled
        </span>
      ) : null}
    </div>
  );
}

type ToolButtonProps = {
  tool: TransformTool;
  label: string;
  hint: string;
  active: boolean;
  onClick: () => void;
};

function ToolButton({ label, hint, active, onClick }: ToolButtonProps) {
  return (
    <button
      type="button"
      title={`${label} (${hint})`}
      onClick={onClick}
      className={`rounded border px-2.5 py-1 text-xs transition ${
        active
          ? "border-sky-500/70 bg-sky-500/15 text-sky-100"
          : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500 hover:text-white"
      }`}
    >
      {label}
      <span className="ml-1.5 hidden text-[10px] text-slate-500 sm:inline">
        {hint}
      </span>
    </button>
  );
}
