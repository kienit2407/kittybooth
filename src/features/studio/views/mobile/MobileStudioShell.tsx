"use client";

import { MobileCaptureView } from "./MobileCaptureView";
import dynamic from "next/dynamic";
import { StudioEditorEntryFallback } from "../../components/StudioEditorEntryFallback";
import { createEditorEntryLoader } from "../../core/editor-entry-loader";
import { useStudioEditorEntry } from "../../hooks/useStudioEditorEntry";

const editorLoader = createEditorEntryLoader(
  () => import("./MobileEditorView").then((mod) => mod.MobileEditorView),
);

const LazyEditor = dynamic(editorLoader.load, {
  ssr: false,
  loading: StudioEditorEntryFallback,
});

export function MobileStudioShell() {
  const { studioStep, Editor } = useStudioEditorEntry(editorLoader, LazyEditor);

  if (studioStep === "editor") {
    return <Editor />;
  }

  return <MobileCaptureView />;
}
