"use client";

import { useEffect, useState } from "react";
import { DesktopCapturePreview } from "./desktop/DesktopCapturePreview";
import { MobileStudioShell } from "./mobile/MobileStudioShell";

interface StudioViewportHostProps {
  initialFrameId?: number | null;
}

const DESKTOP_MIN_WIDTH = 900;

export function StudioViewportHost({ initialFrameId }: StudioViewportHostProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= DESKTOP_MIN_WIDTH : false,
  );

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${DESKTOP_MIN_WIDTH}px)`);
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (isDesktop) {
    return <DesktopCapturePreview initialFrameId={initialFrameId} />;
  }

  return (
    <div className="h-dvh w-full overflow-hidden">
      <MobileStudioShell initialFrameId={initialFrameId} />
    </div>
  );
}
