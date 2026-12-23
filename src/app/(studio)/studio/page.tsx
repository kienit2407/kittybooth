import type { Metadata } from "next";
import { parseStudioSearchParams } from "@/features/studio/core/studio-deeplink";
import { StudioClientLoader } from "./StudioClientLoader";

export const metadata: Metadata = {
  title: "Buồng chụp ảnh",
  description:
    "Chụp ảnh photobooth trực tiếp với khung ảnh Idol mờ, làm đẹp WebGL 60fps và trộn ảnh thư viện Mix Mode.",
};

interface StudioPageProps {
  searchParams: Promise<{
    frameId?: string | string[];
    layout?: string | string[];
    mode?: string | string[];
  }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const params = await searchParams;
  const initialDeepLink = parseStudioSearchParams(params);

  return <StudioClientLoader initialDeepLink={initialDeepLink} />;
}
