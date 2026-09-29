"use client";

import { useSceneStore } from "@/store/sceneStore";

/** Undo / redo / delete / duplicate actions for the editor header. */
export function HistoryToolbar() {
  const undo = useSceneStore((state) => state.undo);
  const redo = useSceneStore((state) => state.redo);
  const past = useSceneStore((state) => state.past);
  const future = useSceneStore((state) => state.future);
  const deleteSelected = useSceneStore((state) => state.deleteSelected);
  const duplicateSelected = useSceneStore((state) => state.duplicateSelected);
  const selectedId = useSceneStore((state) => state.selectedId);

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={past.length === 0}
        onClick={() => undo()}
        className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        title="Undo (Ctrl/Cmd+Z)"
      >
        Undo
      </button>
      <button
        type="button"
        disabled={future.length === 0}
        onClick={() => redo()}
        className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        title="Redo (Ctrl/Cmd+Shift+Z)"
      >
        Redo
      </button>
      <button
        type="button"
        disabled={!selectedId}
        onClick={() => duplicateSelected()}
        className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Duplicate
      </button>
      <button
        type="button"
        disabled={!selectedId}
        onClick={() => deleteSelected()}
        className="rounded border border-rose-800/70 px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Delete
      </button>
    </div>
  );
}
