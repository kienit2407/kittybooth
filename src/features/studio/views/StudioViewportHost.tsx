"use client";

import { useEffect, useState } from "react";
import { DesktopStudioShell } from "./desktop/DesktopStudioShell";
import { MobileStudioShell } from "./mobile/MobileStudioShell";

interface StudioViewportHostProps {
  initialFrameId?: number | null;
}

const DESKTOP_MIN_WIDTH = 1024;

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
    return <DesktopStudioShell initialFrameId={initialFrameId} />;
  }

  return (
    <div className="h-dvh w-full overflow-hidden">
      <MobileStudioShell initialFrameId={initialFrameId} />
    </div>
  );
}
