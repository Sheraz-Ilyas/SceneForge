"use client";

import { useEffect } from "react";

import type { TransformTool } from "@/constants/scene";
import { useSceneStore } from "@/store/sceneStore";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

/** Essential editor shortcuts for the MVP (tools, undo, delete, focus, escape). */
export function useEditorHotkeys() {
  const setTool = useSceneStore((state) => state.setTool);
  const undo = useSceneStore((state) => state.undo);
  const redo = useSceneStore((state) => state.redo);
  const deleteSelected = useSceneStore((state) => state.deleteSelected);
  const clearSelection = useSceneStore((state) => state.clearSelection);
  const requestFocusSelected = useSceneStore(
    (state) => state.requestFocusSelected,
  );
  const duplicateSelected = useSceneStore((state) => state.duplicateSelected);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) {
        return;
      }

      const key = event.key.toLowerCase();
      const mod = event.metaKey || event.ctrlKey;

      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (mod && key === "d") {
        event.preventDefault();
        duplicateSelected();
        return;
      }

      if (key === "delete" || key === "backspace") {
        event.preventDefault();
        deleteSelected();
        return;
      }

      if (key === "escape") {
        clearSelection();
        setTool("select");
        return;
      }

      if (key === "f") {
        requestFocusSelected();
        return;
      }

      const toolMap: Record<string, TransformTool> = {
        v: "select",
        g: "translate",
        r: "rotate",
        s: "scale",
      };

      const tool = toolMap[key];
      if (tool) {
        setTool(tool);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    clearSelection,
    deleteSelected,
    duplicateSelected,
    redo,
    requestFocusSelected,
    setTool,
    undo,
  ]);
}
