"use client";

import { useEffect } from "react";
import { shouldPopForTarget, uiSfx } from "../core/ui-sfx";
import { useStudioStore } from "./useStudioStore";

/** Mount once in the studio host: syncs mute state, pops on clicks, meows on entering the booth. */
export function useUiSfxBridge(): void {
  const soundMuted = useStudioStore((s) => s.toolbar.soundMuted);

  useEffect(() => {
    uiSfx.setMuted(soundMuted);
  }, [soundMuted]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = (event.target as Element | null)?.closest?.(
        "button, [role='tab'], [role='option'], [role='radio'], [role='switch'], [role='menuitem'], [role='checkbox']",
      ) as HTMLElement | null;
      if (!el) return;
      const input = el as HTMLInputElement;
      if (
        shouldPopForTarget({
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute("role"),
          inputType: input.type ?? null,
          sfx: el.getAttribute("data-sfx"),
          disabled: (el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true",
        })
      ) {
        uiSfx.playEvent("press");
      }
    };
    document.addEventListener("click", onClick, true);

    const onRecover = () => {
      if (document.visibilityState !== "hidden") {
        uiSfx.recover();
      }
    };
    const onPointerRecover = () => uiSfx.recover();

    document.addEventListener("visibilitychange", onRecover);
    window.addEventListener("pageshow", onRecover);
    window.addEventListener("focus", onRecover);
    window.addEventListener("pointerdown", onPointerRecover, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", onPointerRecover, {
      capture: true,
      passive: true,
    });

    // Meow only when the user already interacted (autoplay-safe, no console warnings).
    if (navigator.userActivation?.hasBeenActive) uiSfx.playEvent("enterBooth");

    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onRecover);
      window.removeEventListener("pageshow", onRecover);
      window.removeEventListener("focus", onRecover);
      window.removeEventListener("pointerdown", onPointerRecover, true);
      window.removeEventListener("touchstart", onPointerRecover, true);
    };
  }, []);
}
