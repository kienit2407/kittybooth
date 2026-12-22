"use client";

import { useStudioStore } from "../../hooks/useStudioStore";
import { MobileCaptureView } from "./MobileCaptureView";
import { MobileEditorView } from "./MobileEditorView";

interface MobileStudioShellProps {
  initialFrameId?: number | null;
}

export function MobileStudioShell({ initialFrameId }: MobileStudioShellProps) {
  const studioStep = useStudioStore((s) => s.studioStep);

  if (studioStep === "editor") {
    return <MobileEditorView initialFrameId={initialFrameId} />;
  }

  return <MobileCaptureView initialFrameId={initialFrameId} />;
}
