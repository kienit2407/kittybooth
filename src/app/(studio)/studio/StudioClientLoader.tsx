"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { parseStudioUrlSearchParams } from "@/features/studio/core/studio-deeplink";
import { StudioEntryFallback } from "./StudioEntryFallback";

const StudioViewportHost = dynamic(
  () =>
    import("@/features/studio/views/StudioViewportHost").then(
      (mod) => mod.StudioViewportHost,
    ),
  {
    ssr: false,
    loading: StudioEntryFallback,
  },
);

export function StudioClientLoader() {
  const searchParams = useSearchParams();
  const initialDeepLink = useMemo(
    () => parseStudioUrlSearchParams(searchParams),
    [searchParams],
  );

  return <StudioViewportHost initialDeepLink={initialDeepLink} />;
}
