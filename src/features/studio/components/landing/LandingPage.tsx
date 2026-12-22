"use client";

import { useState } from "react";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { LandingFeaturedFrames } from "./LandingFeaturedFrames";
import { LandingHeroBento } from "./LandingHeroBento";
import { LandingHowItWorksBento } from "./LandingHowItWorksBento";

export function LandingPage() {
  const [totalFramesCount, setTotalFramesCount] = useState<number | null>(null);

  return (
    <KittyErrorBoundary fallbackTitle="Trang chủ KittyBooth vừa gặp trục trặc nhỏ">
      <main className="mx-auto min-h-dvh max-w-5xl overflow-x-clip px-4 py-6 sm:px-6 lg:py-10">
        <LandingHeroBento totalFramesCount={totalFramesCount} />
        <LandingFeaturedFrames onTotalFramesResolved={setTotalFramesCount} />
        <LandingHowItWorksBento />
      </main>
    </KittyErrorBoundary>
  );
}
