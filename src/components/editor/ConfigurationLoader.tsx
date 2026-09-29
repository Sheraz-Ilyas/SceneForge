"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EditorShell } from "@/components/editor/EditorShell";
import { getConfiguration } from "@/lib/persistence";
import { useSceneStore } from "@/store/sceneStore";

type ConfigurationLoaderProps = {
  configurationId: string;
};

/**
 * Client loader for /configuration/[id].
 * Reconstructs the scene from serializable localStorage data (no fake backend).
 */
export function ConfigurationLoader({
  configurationId,
}: ConfigurationLoaderProps) {
  const loadConfigurationById = useSceneStore(
    (state) => state.loadConfigurationById,
  );
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );

  useEffect(() => {
    const existing = getConfiguration(configurationId);
    if (!existing) {
      setStatus("missing");
      return;
    }

    const ok = loadConfigurationById(configurationId);
    setStatus(ok ? "ready" : "missing");
  }, [configurationId, loadConfigurationById]);

  if (status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#0b0d11] text-sm text-slate-400">
        Loading configuration…
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#0b0d11] px-6 text-center">
        <h1 className="text-lg font-semibold text-slate-100">
          Configuration not found
        </h1>
        <p className="max-w-md text-sm text-slate-400">
          This share link looks for a configuration saved in this browser&apos;s
          localStorage. It may be missing if it was deleted, or if you opened the
          link on a different device/browser.
        </p>
        <Link
          href="/editor"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900"
        >
          Open editor
        </Link>
      </div>
    );
  }

  return <EditorShell />;
}
