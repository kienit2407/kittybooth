"use client";

import { useState } from "react";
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
  frameCount: 249,
  poseCount: 52,
  stickerCount: 48,
  fontCount: 32,
};

export function LandingPage({ stats = DEFAULT_STATS }: { stats?: LandingLiveStats }) {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("all");
  const galleryCount = useGalleryCount();

  return (
    <KittyErrorBoundary fallbackTitle="Chưa mở được trang chủ">
      <div className="min-h-dvh bg-[var(--kb-paper)]">
        <SmoothScrollProvider />
        <ScrollPawTrail />
        <LandingNavbar galleryCount={galleryCount ?? 0} />
        <main>
          <LandingHeroSection />
          <ScrollRevealSection>
            <LandingStatsBanner stats={stats} />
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
