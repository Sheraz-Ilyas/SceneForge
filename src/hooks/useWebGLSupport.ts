"use client";

import { useEffect, useState } from "react";

import { COMPANY_NAME } from "@/constants/brand";

export type WebGLSupport = {
  ready: boolean;
  supported: boolean;
  message: string | null;
};

/** Detect WebGL availability once on the client. */
export function useWebGLSupport(): WebGLSupport {
  const [state, setState] = useState<WebGLSupport>({
    ready: false,
    supported: true,
    message: null,
  });

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");

      if (!gl) {
        setState({
          ready: true,
          supported: false,
          message:
            `WebGL is unavailable in this browser. ${COMPANY_NAME} needs WebGL to render the 3D workspace.`,
        });
        return;
      }

      setState({ ready: true, supported: true, message: null });
    } catch {
      setState({
        ready: true,
        supported: false,
        message:
          "Unable to initialize WebGL. Try updating your browser or graphics drivers.",
      });
    }
  }, []);

  return state;
}
