"use client";

import { useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  clearStudioDraft,
  hydrateDraftShots,
  loadStudioDraft,
  saveStudioDraft,
  serializeDraftShots,
  STUDIO_DRAFT_KEY,
  type StudioDraftRecord,
} from "../core/studio-draft-db";
import {
  hasStudioDeepLink,
  type StudioDeepLinkParams,
} from "../core/studio-deeplink";
import { useEditorStore } from "./useEditorStore";
import { useStudioStore } from "./useStudioStore";

let printedDraftToken: string | null = null;

function computeStudioDraftToken(): string {
  const studio = useStudioStore.getState();
  const editor = useEditorStore.getState();
  const shotSig = studio.shots
    .map((s) => `${s.id}:${s.slotIndex}:${s.createdAt}`)
    .join(",");
  return [
    shotSig,
    studio.activeFrame?.id ?? "none",
    studio.layoutPreset,
    editor.activeFilterId,
    editor.filterIntensity,
    editor.textLayers.length,
    editor.stickerLayers.length,
    editor.dateStamp.enabled
      ? `${editor.dateStamp.corner}:${editor.dateStamp.backdrop ?? "pill"}`
      : "off",
  ].join("|");
}

/**
 * Called after a print bake has been persisted to the local Gallery so
 * reloading/closing the tab will not show an unnecessary unsaved warning
 * until the user modifies shots or edits again.
 */
export function markStudioDraftPrinted(): void {
  printedDraftToken = computeStudioDraftToken();
}

function buildDraftRecord(): StudioDraftRecord {
  const studio = useStudioStore.getState();
  const editor = useEditorStore.getState();
  // Custom local frames use ephemeral objectUrls (id < 0) that cannot survive reload
  const persistableFrame =
    studio.activeFrame && studio.activeFrame.id > 0 ? studio.activeFrame : null;

  return {
    id: STUDIO_DRAFT_KEY,
    updatedAt: Date.now(),
    studioStep: studio.studioStep,
    flowMode: studio.flowMode,
    layoutPreset: studio.layoutPreset,
    shootExtra: studio.shootExtra,
    extraShotBonus: studio.extraShotBonus,
    activeFrame: persistableFrame,
    shots: serializeDraftShots(studio.shots),
    editor: {
      slotAssignments: editor.slotAssignments,
      slotTransforms: editor.slotTransforms,
      basicBg: editor.basicBg,
      activeFilterId: editor.activeFilterId,
      filterIntensity: editor.filterIntensity,
      textLayers: editor.textLayers,
      stickerLayers: editor.stickerLayers,
      dateStamp: editor.dateStamp,
      nextZIndex: editor.nextZIndex,
    },
  };
}

/**
 * Automatically persists unsaved Studio shots & Editor state to IndexedDB,
 * restores them seamlessly after a page reload (F5), and registers a
 * `beforeunload` confirmation while unprinted shots exist.
 */
export function useStudioDraftPersistence(
  initialDeepLink?: StudioDeepLinkParams | null,
): boolean {
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());
  const hasExplicitDeepLink = hasStudioDeepLink(initialDeepLink ?? null);
  const [draftReady, setDraftReady] = useState(
    () => useStudioStore.getState().shots.length > 0,
  );

  // 1. Hydrate existing draft on mount (only when in-memory store has no shots yet)
  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      try {
        if (useStudioStore.getState().shots.length > 0) {
          return;
        }

        const draft = await loadStudioDraft();
        if (cancelled) return;

        if (draft && useStudioStore.getState().shots.length === 0) {
          const restoredShots = hydrateDraftShots(draft.shots);
          if (restoredShots.length > 0) {
            useStudioStore.setState((curr) => ({
              shots: restoredShots,
              ...(hasExplicitDeepLink
                ? {}
                : {
                    studioStep: draft.studioStep,
                    flowMode: draft.flowMode,
                    layoutPreset: draft.layoutPreset,
                    shootExtra: draft.shootExtra,
                    extraShotBonus: draft.extraShotBonus,
                    activeFrame: curr.activeFrame ?? draft.activeFrame,
                  }),
            }));

            useEditorStore.setState((curr) => ({
              slotAssignments: draft.editor.slotAssignments ?? curr.slotAssignments,
              slotTransforms: draft.editor.slotTransforms ?? curr.slotTransforms,
              basicBg: draft.editor.basicBg ?? curr.basicBg,
              activeFilterId: draft.editor.activeFilterId ?? curr.activeFilterId,
              filterIntensity: draft.editor.filterIntensity ?? curr.filterIntensity,
              textLayers: [...(draft.editor.textLayers ?? [])],
              stickerLayers: [...(draft.editor.stickerLayers ?? [])],
              dateStamp: draft.editor.dateStamp ?? curr.dateStamp,
              nextZIndex: Math.max(1, draft.editor.nextZIndex ?? curr.nextZIndex),
            }));

            kittyToast.info({
              id: "studio-draft-restored",
              title: `Đã khôi phục ${restoredShots.length} ảnh chưa in`,
              description: "Bản nháp của bạn được giữ lại sau khi tải lại trang.",
              duration: 5000,
              action: {
                label: "Bỏ nháp",
                onClick: () => {
                  useStudioStore.getState().clearShots();
                  useStudioStore.getState().setStudioStep("capture");
                  useEditorStore.getState().resetEditor();
                  printedDraftToken = null;
                  void clearStudioDraft();
                },
              },
            });
          }
        }
      } finally {
        if (!cancelled) {
          hydratedRef.current = true;
          setDraftReady(true);
        }
      }
    };

    void restore();

    return () => {
      cancelled = true;
    };
  }, [hasExplicitDeepLink]);

  // 2. Subscribe to Studio & Editor changes to persist draft & guard beforeunload
  useEffect(() => {
    const flushNow = () => {
      if (!hydratedRef.current) return;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      const shots = useStudioStore.getState().shots;
      if (shots.length === 0) {
        printedDraftToken = null;
        writeChainRef.current = writeChainRef.current.then(() =>
          clearStudioDraft(),
        );
        return;
      }

      const record = buildDraftRecord();
      writeChainRef.current = writeChainRef.current.then(() =>
        saveStudioDraft(record),
      );
    };

    const scheduleSave = (delayMs: number) => {
      if (!hydratedRef.current) return;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(flushNow, delayMs);
    };

    const unsubStudio = useStudioStore.subscribe((state, prev) => {
      const shotsChanged = state.shots !== prev.shots;
      const metaChanged =
        state.studioStep !== prev.studioStep ||
        state.flowMode !== prev.flowMode ||
        state.layoutPreset !== prev.layoutPreset ||
        state.shootExtra !== prev.shootExtra ||
        state.extraShotBonus !== prev.extraShotBonus ||
        state.activeFrame !== prev.activeFrame;

      if (shotsChanged) {
        if (state.shots.length === 0) {
          flushNow();
        } else {
          // Persist quickly after capture/upload so an immediate F5 never drops shots
          scheduleSave(80);
        }
      } else if (metaChanged && state.shots.length > 0) {
        scheduleSave(200);
      }
    });

    const unsubEditor = useEditorStore.subscribe((state, prev) => {
      if (useStudioStore.getState().shots.length === 0) return;
      const changed =
        state.slotAssignments !== prev.slotAssignments ||
        state.slotTransforms !== prev.slotTransforms ||
        state.basicBg !== prev.basicBg ||
        state.activeFilterId !== prev.activeFilterId ||
        state.filterIntensity !== prev.filterIntensity ||
        state.textLayers !== prev.textLayers ||
        state.stickerLayers !== prev.stickerLayers ||
        state.dateStamp !== prev.dateStamp;
      if (changed) {
        scheduleSave(280);
      }
    });

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      const { shots } = useStudioStore.getState();
      if (shots.length === 0) return;

      // Always flush any pending draft write right before reload/close
      if (saveTimerRef.current !== null) {
        flushNow();
      }

      const currentToken = computeStudioDraftToken();
      if (printedDraftToken && printedDraftToken === currentToken) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    };

    const onPageHide = () => {
      if (saveTimerRef.current !== null) {
        flushNow();
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      if (saveTimerRef.current !== null) {
        flushNow();
      }
      unsubStudio();
      unsubEditor();
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return draftReady;
}
