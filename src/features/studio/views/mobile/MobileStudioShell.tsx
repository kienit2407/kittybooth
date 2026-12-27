"use client";

import { useStudioStore } from "../../hooks/useStudioStore";
import { MobileCaptureView } from "./MobileCaptureView";
import { MobileEditorView } from "./MobileEditorView";

export function MobileStudioShell() {
  const studioStep = useStudioStore((s) => s.studioStep);

  if (studioStep === "editor") {
    return <MobileEditorView />;
  }

  return <MobileCaptureView />;
}
