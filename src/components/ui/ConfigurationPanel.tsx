"use client";

import { useEffect, useState } from "react";

import { estimateScenePrice } from "@/lib/pricing";
import { useSceneStore } from "@/store/sceneStore";

/** Persistence controls, share links, and estimated total. */
export function ConfigurationPanel() {
  const configurationName = useSceneStore((state) => state.configurationName);
  const setConfigurationName = useSceneStore(
    (state) => state.setConfigurationName,
  );
  const saveCurrentConfiguration = useSceneStore(
    (state) => state.saveCurrentConfiguration,
  );
  const loadConfigurationById = useSceneStore(
    (state) => state.loadConfigurationById,
  );
  const deleteConfigurationById = useSceneStore(
    (state) => state.deleteConfigurationById,
  );
  const refreshSavedConfigurations = useSceneStore(
    (state) => state.refreshSavedConfigurations,
  );
  const savedConfigurations = useSceneStore(
    (state) => state.savedConfigurations,
  );
  const activeConfigurationId = useSceneStore(
    (state) => state.activeConfigurationId,
  );
  const objects = useSceneStore((state) => state.objects);
  const resetScene = useSceneStore((state) => state.resetScene);

  const [message, setMessage] = useState<string | null>(null);
  const total = estimateScenePrice(objects);

  useEffect(() => {
    refreshSavedConfigurations();
  }, [refreshSavedConfigurations]);

  const copyShareLink = async (id: string) => {
    const url = `${window.location.origin}/configuration/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Share link copied");
    } catch {
      setMessage(url);
    }
  };

  return (
    <section className="border-b border-slate-800 px-3 py-3">
      <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Configuration
      </h2>

      <label className="mb-2 flex flex-col gap-1 text-[11px] text-slate-400">
        <span>Name</span>
        <input
          type="text"
          value={configurationName}
          onChange={(event) => setConfigurationName(event.target.value)}
          className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-slate-500"
        />
      </label>

      <div className="mb-2 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            const saved = saveCurrentConfiguration();
            setMessage(saved ? `Saved “${saved.name}”` : "Save failed");
          }}
          className="rounded border border-emerald-700/70 bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-200 hover:border-emerald-500"
        >
          Save
        </button>
        <button
          type="button"
          disabled={!activeConfigurationId}
          onClick={() => {
            if (activeConfigurationId) {
              void copyShareLink(activeConfigurationId);
            }
          }}
          className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Copy link
        </button>
        <button
          type="button"
          onClick={() => {
            resetScene();
            setMessage("Scene reset");
          }}
          className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
        >
          Reset
        </button>
      </div>

      <p className="mb-2 text-[11px] leading-relaxed text-slate-500">
        Save your layout, then copy the link to share the idea with someone else.
      </p>

      <p className="mb-2 text-xs text-slate-300">
        Estimated total{" "}
        <span className="font-semibold text-slate-100">
          ${total.toLocaleString()}
        </span>
      </p>

      {message ? (
        <p className="mb-2 break-all text-[11px] text-sky-300/90">{message}</p>
      ) : null}

      <div className="max-h-28 space-y-1 overflow-y-auto">
        {savedConfigurations.length === 0 ? (
          <p className="text-[11px] text-slate-500">No saved configurations</p>
        ) : (
          savedConfigurations.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] ${
                item.id === activeConfigurationId
                  ? "border-sky-600/50 bg-sky-500/10"
                  : "border-slate-800 bg-slate-950"
              }`}
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left text-slate-200"
                onClick={() => {
                  const ok = loadConfigurationById(item.id);
                  setMessage(ok ? `Loaded “${item.name}”` : "Load failed");
                }}
              >
                {item.name}
              </button>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-200"
                onClick={() => {
                  void copyShareLink(item.id);
                }}
              >
                Link
              </button>
              <button
                type="button"
                className="text-rose-300/80 hover:text-rose-200"
                onClick={() => {
                  deleteConfigurationById(item.id);
                  setMessage("Deleted configuration");
                }}
              >
                Del
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
