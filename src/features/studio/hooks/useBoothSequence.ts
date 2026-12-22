"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { runBoothSequence } from "../core/booth-sequence";
import type { UseCameraCaptureResult } from "./useCameraCapture";
import { useStudioStore } from "./useStudioStore";

export function useBoothSequence(camera: UseCameraCaptureResult) {
  const { status, isCapturing, cancelCountdown, triggerCapture, startCamera } = camera;
  const [auto, setAuto] = useState(true);
  const [running, setRunning] = useState(false);
  const active = useRef<AbortController | null>(null);
  const requesting = useRef(false);

  const cancel = useCallback(() => {
    if (!active.current) return;
    active.current.abort();
    active.current = null;
    cancelCountdown();
    setRunning(false);
  }, [cancelCountdown]);

  useEffect(() => {
    if (status.kind !== "ready") cancel();
  }, [status.kind, cancel]);

  useEffect(() => {
    const stopIfHidden = () => {
      if (document.hidden) cancel();
    };
    document.addEventListener("visibilitychange", stopIfHidden);
    window.addEventListener("pagehide", cancel);
    return () => {
      document.removeEventListener("visibilitychange", stopIfHidden);
      window.removeEventListener("pagehide", cancel);
      active.current?.abort();
      active.current = null;
      cancelCountdown();
    };
  }, [cancel, cancelCountdown]);

  const start = useCallback(() => {
    if (document.hidden || active.current || isCapturing || requesting.current) return;
    if (status.kind !== "ready") {
      if (status.kind === "requesting") return;
      requesting.current = true;
      void startCamera().finally(() => { requesting.current = false; });
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setRunning(true);
    void runBoothSequence(useStudioStore.getState, triggerCapture, auto, controller.signal)
      .finally(() => {
        if (controller !== active.current) return;
        active.current = null;
        setRunning(false);
      });
  }, [auto, isCapturing, startCamera, status.kind, triggerCapture]);

  return { running, auto, setAuto, start, cancel };
}
