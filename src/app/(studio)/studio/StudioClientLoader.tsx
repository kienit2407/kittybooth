"use client";

import dynamic from "next/dynamic";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { StudioDeepLinkParams } from "@/features/studio/core/studio-deeplink";

const StudioViewportHost = dynamic(
  () =>
    import("@/features/studio/views/StudioViewportHost").then(
      (mod) => mod.StudioViewportHost,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-dvh w-full flex-col items-center justify-center bg-[var(--kb-surface-studio)] px-6 text-center">
        <KittyMascot expression="camera" size={96} />
        <p className="mt-3 text-sm font-black text-[var(--kb-ink-deep)]">
          Đang chuẩn bị buồng chụp KittyBooth...
        </p>
      </div>
    ),
  },
);

export function StudioClientLoader({
  initialDeepLink,
}: {
  initialDeepLink: StudioDeepLinkParams;
}) {
  return <StudioViewportHost initialDeepLink={initialDeepLink} />;
}
