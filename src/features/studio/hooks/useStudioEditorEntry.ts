"use client";

import { useEffect, useMemo, type ComponentType } from "react";
import type { createEditorEntryLoader } from "../core/editor-entry-loader";
import type { StudioDeepLinkParams } from "../core/studio-deeplink";
import { useStudioStore } from "./useStudioStore";

export interface StudioEditorEntryProps {
  initialDeepLink?: StudioDeepLinkParams | null;
}

type EditorComponent = ComponentType<StudioEditorEntryProps>;
type EditorLoader = ReturnType<typeof createEditorEntryLoader<EditorComponent>>;

function prefersSaveData(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return connection?.saveData === true;
}

export function useStudioEditorEntry(
  loader: EditorLoader,
  LazyEditor: EditorComponent,
) {
  const studioStep = useStudioStore((s) => s.studioStep);
  const hasShots = useStudioStore((s) => s.shots.length > 0);

  // An actual captured/uploaded/restored photo is user intent. Import code for
  // this viewport only; React never mounts editor or starts its data hooks yet.
  useEffect(() => {
    if (studioStep !== "capture" || !hasShots || prefersSaveData()) return;
    void loader.load().catch(() => {
      // Keep capture usable. The actual editor entry can retry the chunk.
    });
  }, [studioStep, hasShots, loader]);

  // Freeze the component choice for each editor visit. If the preloaded
  // module is already ready, render it directly instead of re-suspending a
  // lazy wrapper for a cached Promise; if not, keep the existing async view
  // for this visit rather than remounting mid-edit when preload completes.
  const Editor = useMemo(
    () => (studioStep === "editor" ? loader.peek() ?? LazyEditor : LazyEditor),
    [studioStep, loader, LazyEditor],
  );

  return { studioStep, Editor };
}
