"use client";

import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { useStudioStore } from "../../hooks/useStudioStore";
import { DesktopCaptureView } from "./DesktopCaptureView";
import { DesktopEditorView } from "./DesktopEditorView";

interface DesktopStudioShellProps {
  initialFrameId?: number | null;
}

export function DesktopStudioShell({ initialFrameId }: DesktopStudioShellProps) {
  const studioStep = useStudioStore((s) => s.studioStep);

  return (
    <KittyErrorBoundary fallbackTitle="Buồng chụp Desktop vừa gặp trục trặc nhỏ">
      {studioStep === "editor" ? (
        <DesktopEditorView initialFrameId={initialFrameId} />
      ) : (
        <DesktopCaptureView initialFrameId={initialFrameId} />
      )}
    </KittyErrorBoundary>
  );
}
