"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";

import { CameraToolbar } from "@/components/ui/CameraToolbar";
import { ConfigurationPanel } from "@/components/ui/ConfigurationPanel";
import { HistoryToolbar } from "@/components/ui/HistoryToolbar";
import { Inspector } from "@/components/ui/Inspector";
import { PerformanceLabPanel } from "@/components/ui/PerformanceLabPanel";
import { PerformancePanel } from "@/components/ui/PerformancePanel";
import { PricingPanel } from "@/components/ui/PricingPanel";
import { ProductLibrary } from "@/components/ui/ProductLibrary";
import { RoomPanel } from "@/components/ui/RoomPanel";
import { SceneHierarchy } from "@/components/ui/SceneHierarchy";
import { SelectionStatus } from "@/components/ui/SelectionStatus";
import { TransformToolbar } from "@/components/ui/TransformToolbar";
import { COMPANY_NAME } from "@/constants/brand";
import { useEditorHotkeys } from "@/hooks/useEditorHotkeys";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useEditorStore } from "@/store/editorStore";

const SceneCanvas = dynamic(
  () =>
    import("@/components/scene/SceneCanvas").then((mod) => mod.SceneCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0f1115] text-sm text-slate-400">
        Loading 3D workspace…
      </div>
    ),
  },
);

/**
 * Production editor shell with responsive panels, quality controls, and WebGL gate.
 */
export function EditorShell() {
  useEditorHotkeys();
  const webgl = useWebGLSupport();
  const leftOpen = useEditorStore((state) => state.leftOpen);
  const rightOpen = useEditorStore((state) => state.rightOpen);
  const toggleLeft = useEditorStore((state) => state.toggleLeft);
  const toggleRight = useEditorStore((state) => state.toggleRight);
  const setLeftOpen = useEditorStore((state) => state.setLeftOpen);
  const setRightOpen = useEditorStore((state) => state.setRightOpen);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const sync = () => {
      setIsDesktop(media.matches);
      if (media.matches) {
        setLeftOpen(true);
        setRightOpen(true);
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [setLeftOpen, setRightOpen]);

  if (!webgl.ready) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0b0d11] text-sm text-slate-400">
        Checking graphics support…
      </div>
    );
  }

  if (!webgl.supported) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-[#0b0d11] px-6 text-center">
        <h1 className="text-lg font-semibold text-slate-100">
          WebGL unavailable
        </h1>
        <p className="max-w-md text-sm text-slate-400">{webgl.message}</p>
        <Link
          href="/"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900"
        >
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col bg-[#0b0d11] text-slate-100">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link href="/" className="text-sm font-semibold tracking-wide">
            {COMPANY_NAME}
          </Link>
          <span className="hidden text-xs text-slate-500 md:inline">
            Room planner
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <TransformToolbar />
          <HistoryToolbar />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLeft}
            className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 xl:hidden"
          >
            {leftOpen ? "Hide library" : "Library"}
          </button>
          <button
            type="button"
            onClick={toggleRight}
            className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 xl:hidden"
          >
            {rightOpen ? "Hide inspector" : "Inspector"}
          </button>
          <span className="hidden rounded border border-slate-700 px-2 py-0.5 text-[11px] uppercase tracking-wider text-slate-400 sm:inline">
            Complete
          </span>
        </div>
      </header>

      <div className="flex shrink-0 items-center gap-3 overflow-x-auto border-b border-slate-800 px-3 py-2 sm:px-4">
        <CameraToolbar />
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col xl:flex-row">
        {(leftOpen || isDesktop) && (
          <aside
            className={`z-20 flex w-full shrink-0 flex-col overflow-hidden border-slate-800 bg-[#0d1016] max-xl:absolute max-xl:inset-y-0 max-xl:left-0 max-xl:max-h-full max-xl:w-[min(100%,20rem)] max-xl:border-r xl:relative xl:max-h-none xl:w-72 xl:border-r ${
              leftOpen ? "" : "xl:flex"
            }`}
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              <RoomPanel />
              <ConfigurationPanel />
              <PricingPanel />
              <ProductLibrary />
              <PerformanceLabPanel />
              <SceneHierarchy />
            </div>
          </aside>
        )}

        <main className="relative min-h-[45vh] min-w-0 flex-1 xl:min-h-0">
          <SceneCanvas />
          <div className="pointer-events-none absolute bottom-3 right-3 z-10">
            <PerformancePanel />
          </div>
          {!isDesktop && (leftOpen || rightOpen) ? (
            <button
              type="button"
              aria-label="Close panels"
              className="absolute inset-0 z-10 bg-black/40"
              onClick={() => {
                setLeftOpen(false);
                setRightOpen(false);
              }}
            />
          ) : null}
        </main>

        {(rightOpen || isDesktop) && (
          <div
            className={`z-20 w-full shrink-0 overflow-hidden border-slate-800 bg-[#0d1016] max-xl:absolute max-xl:inset-y-0 max-xl:right-0 max-xl:w-[min(100%,22rem)] max-xl:border-l xl:relative xl:w-80 xl:border-l 2xl:w-96 ${
              rightOpen ? "" : "xl:block"
            }`}
          >
            <Inspector />
          </div>
        )}
      </div>

      <SelectionStatus />
    </div>
  );
}
