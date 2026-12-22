"use client";

import dynamic from "next/dynamic";

const GalleryView = dynamic(
  () =>
    import("@/features/studio/components/gallery/GalleryView").then(
      (mod) => mod.GalleryView,
    ),
  {
    ssr: false,
    loading: () => (
      <main className="mx-auto min-h-dvh max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="kb-skeleton h-14 w-64 rounded-[var(--kb-radius-tile)]" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-card)]"
            />
          ))}
        </div>
      </main>
    ),
  },
);

export function GalleryClientLoader() {
  return <GalleryView />;
}
