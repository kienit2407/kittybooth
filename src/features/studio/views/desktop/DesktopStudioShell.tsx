"use client";

import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import type { StudioDeepLinkParams } from "../../core/studio-deeplink";
import { useStudioStore } from "../../hooks/useStudioStore";
import { DesktopCaptureView } from "./DesktopCaptureView";
import { DesktopEditorView } from "./DesktopEditorView";

interface DesktopStudioShellProps {
  initialDeepLink?: StudioDeepLinkParams | null;
}

export function DesktopStudioShell({ initialDeepLink }: DesktopStudioShellProps) {
  const studioStep = useStudioStore((s) => s.studioStep);

  return (
    <KittyErrorBoundary fallbackTitle="Buồng chụp Desktop vừa gặp trục trặc nhỏ">
      {studioStep === "editor" ? (
        <DesktopEditorView initialDeepLink={initialDeepLink} />
      ) : (
        <DesktopCaptureView initialDeepLink={initialDeepLink} />
      )}
    </KittyErrorBoundary>
  );
}
