"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { parseStudioUrlSearchParams } from "@/features/studio/core/studio-deeplink";
import { StudioViewportHost } from "@/features/studio/views/StudioViewportHost";

// Capture is the required route shell; ship it with the route scripts to avoid
// a second JavaScript request waterfall. Editor stays lazy after photo intent.
export function StudioClientLoader() {
  const searchParams = useSearchParams();
  const initialDeepLink = useMemo(
    () => parseStudioUrlSearchParams(searchParams),
    [searchParams],
  );

  return <StudioViewportHost initialDeepLink={initialDeepLink} />;
}
