"use client";

import dynamic from "next/dynamic";
import { KittyLoader } from "@/components/ui/KittyLoader";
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
        <KittyLoader
          variant="card"
          expression="camera"
          label="Đang chuẩn bị buồng chụp"
          description="Kitty đang bật đèn và xếp khung ảnh cho bạn..."
        />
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
