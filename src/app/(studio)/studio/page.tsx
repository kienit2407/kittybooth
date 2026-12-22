import type { Metadata } from "next";
import { z } from "zod";
import { StudioClientLoader } from "./StudioClientLoader";

export const metadata: Metadata = {
  title: "Buồng chụp ảnh",
  description:
    "Chụp ảnh photobooth trực tiếp với khung ảnh Idol mờ, làm đẹp WebGL 60fps và trộn ảnh thư viện Mix Mode.",
};

const frameIdQuerySchema = z.coerce.number().int().min(1).max(2_147_483_647);

interface StudioPageProps {
  searchParams: Promise<{ frameId?: string }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const params = await searchParams;
  const parsed =
    params.frameId && /^\d+$/.test(params.frameId)
      ? frameIdQuerySchema.safeParse(params.frameId)
      : null;

  return <StudioClientLoader initialFrameId={parsed?.success ? parsed.data : null} />;
}
