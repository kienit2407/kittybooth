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
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("all");
  const galleryCount = useGalleryCount();

  return (
    <KittyErrorBoundary fallbackTitle="Chưa mở được trang chủ">
      <div className="min-h-dvh bg-[var(--kb-paper)]">
        <LandingNavbar galleryCount={galleryCount ?? 0} />
        <main>
          <LandingHeroSection />
          <LandingModesBento onPickCategory={setSelectedCategorySlug} />
          <LandingShowcaseBento />
          <LandingFeaturedFrames
            selectedSlug={selectedCategorySlug}
            onSelectSlug={setSelectedCategorySlug}
          />
        </main>
        <LandingFaqFooter />
      </div>
    </KittyErrorBoundary>
  );
}
