"use client";

import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { DesktopCaptureView } from "./DesktopCaptureView";
import dynamic from "next/dynamic";
import { StudioEditorEntryFallback } from "../../components/StudioEditorEntryFallback";
import { createEditorEntryLoader } from "../../core/editor-entry-loader";
import { useStudioEditorEntry, type StudioEditorEntryProps } from "../../hooks/useStudioEditorEntry";

const editorLoader = createEditorEntryLoader(
  () => import("./DesktopEditorView").then((mod) => mod.DesktopEditorView),
);

const LazyEditor = dynamic(editorLoader.load, {
  ssr: false,
  loading: StudioEditorEntryFallback,
});

export function DesktopStudioShell({ initialDeepLink }: StudioEditorEntryProps) {
  const { studioStep, Editor } = useStudioEditorEntry(editorLoader, LazyEditor);

  return (
    <KittyErrorBoundary fallbackTitle="Buồng chụp Desktop vừa gặp trục trặc nhỏ">
      {studioStep === "editor" ? (
        <Editor />
      ) : (
        <DesktopCaptureView initialDeepLink={initialDeepLink} />
      )}
    </KittyErrorBoundary>
  );
}
