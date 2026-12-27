import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioClientLoader } from "./StudioClientLoader";
import { StudioEntryFallback } from "./StudioEntryFallback";

export const metadata: Metadata = {
  title: "Buồng chụp ảnh",
  description:
    "Chụp ảnh photobooth trực tiếp với khung ảnh Idol mờ, làm đẹp WebGL 60fps và trộn ảnh thư viện Mix Mode.",
};

// Studio has no request-dependent server data. Keep its shell static so Link
// can prefetch it from the CDN; query-specific setup runs only after navigation.
export default function StudioPage() {
  return (
    <Suspense fallback={<StudioEntryFallback />}>
      <StudioClientLoader />
    </Suspense>
  );
}
