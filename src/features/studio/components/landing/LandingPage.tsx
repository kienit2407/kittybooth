"use client";

import { useRef, useState } from "react";
import { useLandingMotionVisibility } from "./useLandingMotionVisibility";
import "./landing-motion.css";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { useGalleryCount } from "../../hooks/useGalleryCount";
import { LandingFaqFooter } from "./LandingFaqFooter";
import { LandingFeaturedFrames } from "./LandingFeaturedFrames";
import { LandingHeroSection } from "./LandingHeroSection";
import { LandingModesBento } from "./LandingModesBento";
import { LandingNavbar } from "./LandingNavbar";
import { LandingShowcaseBento } from "./LandingShowcaseBento";
import { LandingStatsBanner, type LandingLiveStats } from "./LandingStatsBanner";
import { ScrollPawTrail } from "./ScrollPawTrail";
import { ScrollRevealSection } from "./ScrollRevealSection";

const DEFAULT_STATS: LandingLiveStats = {
  frameCount: 0,
  poseCount: 52,
  stickerCount: 48,
  fontCount: 32,
};

export function LandingPage({ stats = DEFAULT_STATS }: { stats?: LandingLiveStats }) {
  const landingRef = useRef<HTMLDivElement>(null);
  useLandingMotionVisibility(landingRef);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("all");
  const galleryCount = useGalleryCount();
  const [liveFrameCount, setLiveFrameCount] = useState<number | null>(null);

  return (
    <KittyErrorBoundary fallbackTitle="Chưa mở được trang chủ">
      <div ref={landingRef} data-kb-landing-motion className="min-h-dvh bg-[var(--kb-paper)]">
        <SmoothScrollProvider />
        <ScrollPawTrail />
        <LandingNavbar galleryCount={galleryCount ?? 0} />
        <main>
          <LandingHeroSection />
          <ScrollRevealSection>
            <LandingStatsBanner stats={{ ...stats, frameCount: liveFrameCount ?? stats.frameCount }} />
          </ScrollRevealSection>
          <ScrollRevealSection>
            <LandingModesBento />
          </ScrollRevealSection>
          <ScrollRevealSection>
            <LandingShowcaseBento />
          </ScrollRevealSection>
          <ScrollRevealSection>
            <LandingFeaturedFrames
              selectedSlug={selectedCategorySlug}
              onSelectSlug={setSelectedCategorySlug}
              onTotalFramesResolved={setLiveFrameCount}
            />
          </ScrollRevealSection>
        </main>
        <ScrollRevealSection>
          <LandingFaqFooter />
        </ScrollRevealSection>
      </div>
    </KittyErrorBoundary>
  );
}
