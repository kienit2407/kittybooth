"use client";

import { useEffect, useState } from "react";
import { KittyLoader } from "@/components/ui/KittyLoader";
import { StudioCatalogProvider } from "../hooks/StudioCatalogProvider";
import { useStudioDraftPersistence } from "../hooks/useStudioDraftPersistence";
import { useUiSfxBridge } from "../hooks/useUiSfx";
import type { StudioDeepLinkParams } from "../core/studio-deeplink";
import { DesktopStudioShell } from "./desktop/DesktopStudioShell";
import { MobileStudioShell } from "./mobile/MobileStudioShell";

interface StudioViewportHostProps {
  initialDeepLink?: StudioDeepLinkParams | null;
}

const DESKTOP_MIN_WIDTH = 1024;

export function StudioViewportHost({ initialDeepLink }: StudioViewportHostProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= DESKTOP_MIN_WIDTH : false,
  );

  useUiSfxBridge();
  const draftReady = useStudioDraftPersistence(initialDeepLink);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${DESKTOP_MIN_WIDTH}px)`);
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (!draftReady) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-[var(--kb-paper)]">
        <KittyLoader
          variant="card"
          expression="camera"
          label="Đang mở buồng chụp"
        />
      </div>
    );
  }

  return (
    <StudioCatalogProvider initialDeepLink={initialDeepLink}>
      {isDesktop ? (
        <DesktopStudioShell initialDeepLink={initialDeepLink} />
      ) : (
        <div className="h-dvh w-full overflow-hidden">
          <MobileStudioShell />
        </div>
      )}
    </StudioCatalogProvider>
  );
}
