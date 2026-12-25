import { and, eq, sql } from "drizzle-orm";
import { LandingPage } from "@/features/studio/components/landing/LandingPage";
import type { LandingLiveStats } from "@/features/studio/components/landing/LandingStatsBanner";
import { EDITOR_FONT_OPTIONS } from "@/features/studio/core/editor-types";
import { getDb } from "@/lib/db";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { categories, frames, poses, stickers } from "@/lib/db/schema";

export const revalidate = 60;

async function getLandingStats(): Promise<LandingLiveStats> {
  const fallback: LandingLiveStats = {
    frameCount: 249,
    poseCount: 52,
    stickerCount: 48,
    fontCount: EDITOR_FONT_OPTIONS.length,
  };

  try {
    const db = getDb();
    const [frameRes, poseRes, stickerRes] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(frames)
        .innerJoin(categories, eq(frames.categoryId, categories.id))
        .where(and(eq(categories.isActive, true), publicFrameVisibility())),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(poses)
        .where(eq(poses.isActive, true)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(stickers)
        .where(eq(stickers.isActive, true)),
    ]);

    return {
      frameCount: frameRes[0]?.count || fallback.frameCount,
      poseCount: poseRes[0]?.count || fallback.poseCount,
      stickerCount: stickerRes[0]?.count || fallback.stickerCount,
      fontCount: EDITOR_FONT_OPTIONS.length,
    };
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const stats = await getLandingStats();
  return <LandingPage stats={stats} />;
}
