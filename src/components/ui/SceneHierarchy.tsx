"use client";

import { buildHierarchy, type HierarchyNode } from "@/lib/hierarchy";
import { useSceneStore } from "@/store/sceneStore";

/** Left-panel scene hierarchy — selection stays synced with the 3D viewport. */
export function SceneHierarchy() {
  const objects = useSceneStore((state) => state.objects);
  const selectedId = useSceneStore((state) => state.selectedId);
  const select = useSceneStore((state) => state.select);
  const setObjectVisible = useSceneStore((state) => state.setObjectVisible);
  const setObjectLocked = useSceneStore((state) => state.setObjectLocked);

  const roots = buildHierarchy(objects);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="border-b border-slate-800 px-3 py-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Hierarchy
        </h2>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {roots.length === 0 ? (
          <p className="px-2 py-3 text-xs text-slate-500">Scene is empty</p>
        ) : (
          <ul className="space-y-0.5">
            {roots.map((node) => (
              <HierarchyItem
                key={node.object.id}
                node={node}
                depth={0}
                selectedId={selectedId}
                onSelect={select}
                onToggleVisible={setObjectVisible}
                onToggleLocked={setObjectLocked}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

type HierarchyItemProps = {
  node: HierarchyNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleVisible: (id: string, visible: boolean) => void;
  onToggleLocked: (id: string, locked: boolean) => void;
};

function HierarchyItem({
  node,
  depth,
  selectedId,
  onSelect,
  onToggleVisible,
  onToggleLocked,
}: HierarchyItemProps) {
  const { object, children } = node;
  const isSelected = selectedId === object.id;

  return (
    <li>
      <div
        className={`group flex items-center gap-1 rounded px-1 py-1 text-xs ${
          isSelected
            ? "bg-sky-500/15 text-sky-100"
            : "text-slate-300 hover:bg-slate-800/70"
        }`}
        style={{ paddingLeft: 4 + depth * 12 }}
      >
        <button
          type="button"
          className="min-w-0 flex-1 truncate text-left"
          onClick={() => onSelect(object.id)}
        >
          {object.name}
          {object.type === "group" ? (
            <span className="ml-1 text-[10px] text-slate-500">group</span>
          ) : null}
        </button>
        <button
          type="button"
          title={object.visible ? "Hide" : "Show"}
          onClick={() => onToggleVisible(object.id, !object.visible)}
          className="rounded px-1 text-[10px] text-slate-500 opacity-70 hover:bg-slate-900 hover:text-slate-200 group-hover:opacity-100"
        >
          {object.visible ? "Vis" : "Hid"}
        </button>
        <button
          type="button"
          title={object.locked ? "Unlock" : "Lock"}
          onClick={() => onToggleLocked(object.id, !object.locked)}
          className="rounded px-1 text-[10px] text-slate-500 opacity-70 hover:bg-slate-900 hover:text-slate-200 group-hover:opacity-100"
        >
          {object.locked ? "Lock" : "Free"}
        </button>
      </div>
      {children.length > 0 ? (
        <ul>
          {children.map((child) => (
            <HierarchyItem
              key={child.object.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              onToggleVisible={onToggleVisible}
              onToggleLocked={onToggleLocked}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
