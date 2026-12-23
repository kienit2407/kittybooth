"use client";

import type { StudioDeepLinkParams } from "../../core/studio-deeplink";
import { useStudioStore } from "../../hooks/useStudioStore";
import { MobileCaptureView } from "./MobileCaptureView";
import { MobileEditorView } from "./MobileEditorView";

interface MobileStudioShellProps {
  initialDeepLink?: StudioDeepLinkParams | null;
}

export function MobileStudioShell({ initialDeepLink }: MobileStudioShellProps) {
  const studioStep = useStudioStore((s) => s.studioStep);

  if (studioStep === "editor") {
    return <MobileEditorView initialDeepLink={initialDeepLink} />;
  }

  return <MobileCaptureView initialDeepLink={initialDeepLink} />;
}
