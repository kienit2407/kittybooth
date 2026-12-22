"use client";

import { useState } from "react";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { useGalleryCount } from "../../hooks/useGalleryCount";
import { LandingFaqFooter } from "./LandingFaqFooter";
import { LandingFeaturedFrames } from "./LandingFeaturedFrames";
import { LandingHeroSection } from "./LandingHeroSection";
import { LandingModesBento } from "./LandingModesBento";
import { LandingNavbar } from "./LandingNavbar";
import { LandingShowcaseBento } from "./LandingShowcaseBento";

export function LandingPage() {
  const [totalFramesCount, setTotalFramesCount] = useState<number | null>(null);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("all");
  const galleryCount = useGalleryCount();

  return (
    <KittyErrorBoundary fallbackTitle="Trang chủ KittyBooth vừa gặp trục trặc nhỏ">
      <div className="min-h-dvh w-full overflow-x-clip bg-[var(--kb-paper)]">
        <LandingNavbar galleryCount={galleryCount} />
        <main>
          <LandingHeroSection
            totalFramesCount={totalFramesCount}
            galleryCount={galleryCount}
          />
          <LandingModesBento onPickCategorySlug={setSelectedCategorySlug} />
          <LandingShowcaseBento />
          <LandingFeaturedFrames
            selectedSlug={selectedCategorySlug}
            onSelectSlug={setSelectedCategorySlug}
            onTotalFramesResolved={setTotalFramesCount}
          />
          <LandingFaqFooter />
        </main>
      </div>
    </KittyErrorBoundary>
  );
}
