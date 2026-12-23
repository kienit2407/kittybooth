"use client";

import { useEffect } from "react";
import type { Booth } from "./useCaptureBooth";

export function useBoothKeys(booth: Booth) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.metaKey || e.altKey || e.ctrlKey || e.repeat || document.querySelector('[role="dialog"]')) return;
      if (e.code === "Escape") {
        if (booth.running) booth.sequence.cancel();
        else if (booth.panel) booth.open(null);
        else if (booth.retake) booth.store.setRetakeSlotIndex(null);
      }
      if (e.code !== "Space" || booth.running || booth.full || booth.busy) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a, [contenteditable], [role=switch], [role=slider]')) return;
      e.preventDefault();
      booth.press();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booth]);
}
