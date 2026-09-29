"use client";

import {
  MATERIAL_CATEGORIES,
  findMatchingPresetId,
  getPresetsByCategory,
  type MaterialPresetId,
} from "@/constants/materials";
import { NumberField } from "@/components/ui/NumberField";
import { Vector3Field } from "@/components/ui/Vector3Field";
import { useSceneStore } from "@/store/sceneStore";

/**
 * Right-side inspector (Milestone 8 + materials from Milestone 10).
 * Edits application state; the 3D scene reacts through store subscriptions.
 */
export function Inspector() {
  const selectedId = useSceneStore((state) => state.selectedId);
  const object = useSceneStore((state) =>
    state.selectedId
      ? state.objects.find((item) => item.id === state.selectedId)
      : undefined,
  );
  const updateTransform = useSceneStore((state) => state.updateTransform);
  const updateMaterial = useSceneStore((state) => state.updateMaterial);
  const applyMaterial = useSceneStore((state) => state.applyMaterial);
  const setObjectVisible = useSceneStore((state) => state.setObjectVisible);
  const setObjectLocked = useSceneStore((state) => state.setObjectLocked);
  const renameObject = useSceneStore((state) => state.renameObject);
  const commitRename = useSceneStore((state) => state.commitRename);
  const setObjectPrice = useSceneStore((state) => state.setObjectPrice);
  const deleteSelected = useSceneStore((state) => state.deleteSelected);
  const duplicateSelected = useSceneStore((state) => state.duplicateSelected);
  const requestFocusSelected = useSceneStore(
    (state) => state.requestFocusSelected,
  );

  if (!selectedId || !object) {
    return (
      <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-[#0d1016]">
        <header className="border-b border-slate-800 px-4 py-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Inspector
          </h2>
        </header>
        <div className="flex flex-1 items-center justify-center px-4 text-sm text-slate-500">
          No object selected
        </div>
      </aside>
    );
  }

  const matchingPresetId = findMatchingPresetId(object.material);
  const transformDisabled = object.locked;

  return (
    <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-[#0d1016]">
      <header className="border-b border-slate-800 px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Inspector
        </h2>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <section className="space-y-3">
          <label className="flex flex-col gap-1 text-[11px] text-slate-400">
            <span className="uppercase tracking-wider">Name</span>
            <input
              type="text"
              value={object.name}
              onChange={(event) => renameObject(object.id, event.target.value)}
              onBlur={(event) => {
                commitRename(object.id, event.target.value);
              }}
              className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-slate-500"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => requestFocusSelected()}
              className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
            >
              Focus
            </button>
            <button
              type="button"
              onClick={() => duplicateSelected()}
              className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => deleteSelected()}
              className="rounded border border-rose-800/80 px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500"
            >
              Delete
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-slate-800 bg-slate-950/60 px-2 py-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Type
              </p>
              <p className="mt-1 font-medium text-slate-200">{object.type}</p>
            </div>
            <label className="rounded border border-slate-800 bg-slate-950/60 px-2 py-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Price
              </p>
              <input
                type="number"
                min={0}
                step={1}
                value={object.price}
                onChange={(event) =>
                  setObjectPrice(object.id, event.target.valueAsNumber)
                }
                className="mt-1 w-full bg-transparent font-medium text-slate-200 outline-none"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <ToggleChip
              label="Visible"
              active={object.visible}
              onClick={() => setObjectVisible(object.id, !object.visible)}
            />
            <ToggleChip
              label="Locked"
              active={object.locked}
              onClick={() => setObjectLocked(object.id, !object.locked)}
            />
          </div>
        </section>

        <section className="space-y-4 border-t border-slate-800 pt-4">
          <Vector3Field
            label="Position"
            value={object.position}
            disabled={transformDisabled}
            onChange={(position) => updateTransform(object.id, { position })}
          />
          <Vector3Field
            label="Rotation (rad)"
            value={object.rotation}
            step={0.01}
            disabled={transformDisabled}
            onChange={(rotation) => updateTransform(object.id, { rotation })}
          />
          <Vector3Field
            label="Scale"
            value={object.scale}
            step={0.01}
            min={0.01}
            disabled={transformDisabled}
            onChange={(scale) => updateTransform(object.id, { scale })}
          />
          {transformDisabled ? (
            <p className="text-[11px] text-amber-500/90">
              Object is locked — unlock to transform.
            </p>
          ) : null}
        </section>

        <section className="space-y-3 border-t border-slate-800 pt-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Material
          </p>

          {MATERIAL_CATEGORIES.map((category) => (
            <div key={category} className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                {category}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {getPresetsByCategory(category).map((preset) => {
                  const isActive = matchingPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.name}
                      onClick={() =>
                        applyMaterial(object.id, { ...preset.material })
                      }
                      className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] transition ${
                        isActive
                          ? "border-sky-500/70 bg-sky-500/10 text-sky-200"
                          : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-sm border border-black/30"
                        style={{ backgroundColor: preset.material.color }}
                      />
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="flex flex-col gap-1 text-[11px] text-slate-400">
              <span className="uppercase tracking-wider">Color</span>
              <input
                type="color"
                value={normalizeHex(object.material.color)}
                onChange={(event) =>
                  updateMaterial(object.id, { color: event.target.value })
                }
                className="h-9 w-full cursor-pointer rounded border border-slate-700 bg-slate-950"
              />
            </label>
            <NumberField
              label="Roughness"
              value={object.material.roughness}
              min={0}
              max={1}
              step={0.01}
              onChange={(roughness) => updateMaterial(object.id, { roughness })}
            />
            <NumberField
              label="Metalness"
              value={object.material.metalness}
              min={0}
              max={1}
              step={0.01}
              onChange={(metalness) => updateMaterial(object.id, { metalness })}
            />
          </div>

          {matchingPresetId ? (
            <p className="text-[11px] text-slate-500">
              Preset: {formatPresetLabel(matchingPresetId)}
            </p>
          ) : (
            <p className="text-[11px] text-slate-500">Custom material</p>
          )}
        </section>
      </div>
    </aside>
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
      className={`flex-1 rounded border px-2 py-1.5 text-xs transition ${
        active
          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
          : "border-slate-700 bg-slate-950 text-slate-400"
      }`}
    >
      {label}: {active ? "On" : "Off"}
    </button>
  );
}

function normalizeHex(color: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return color;
  }

  return "#888888";
}

function formatPresetLabel(id: MaterialPresetId): string {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
