"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";

interface LandingNavbarProps {
  galleryCount: number;
}

export function LandingNavbar({ galleryCount }: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--z-header)] px-4 transition-all duration-300 sm:px-6",
        scrolled ? "pt-3" : "pt-4",
      )}
    >
      <nav
        aria-label="Điều hướng chính"
        className={cn(
          "mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 transition-all duration-300",
          scrolled
            ? "max-w-4xl rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 shadow-[var(--kb-shadow-soft)] backdrop-blur-md"
            : "rounded-[var(--kb-radius-pill)] bg-transparent",
        )}
      >
        <Link
          href="/"
          className="group flex min-h-11 items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--kb-ink-deep)]"
        >
          <KittyMascot expression="peek" size={38} className="translate-y-0.5" />
          <span>
            kitty<span className="text-[var(--kb-strawberry)]">booth</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#kho-khung"
            className="hidden min-h-11 items-center rounded-[var(--kb-radius-pill)] px-3.5 text-sm font-bold text-[var(--kb-ink)] transition-colors hover:bg-[var(--kb-surface-card)]/80 hover:text-[var(--kb-ink-deep)] md:inline-flex"
          >
            Kho khung
          </a>

          <Link
            href="/gallery"
            className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px] sm:text-sm"
          >
            <GalleryAlbumNavIcon className="size-5" />
            <span className="hidden sm:inline">Ảnh của bạn</span>
            {galleryCount > 0 && (
              <span className="kb-tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--kb-butter)] px-1.5 text-[11px] font-extrabold text-[var(--kb-butter-fg)]">
                {galleryCount}
              </span>
            )}
          </Link>

          <Link
            href="/studio"
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-3.5 text-xs font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:gap-2 sm:px-5 sm:text-sm"
          >
            <StudioCameraNavIcon
              className="size-5"
              style={{
                ["--ni-main" as string]: "var(--kb-surface-card)",
                ["--ni-cut" as string]: "var(--kb-strawberry)",
              }}
            />
            <span>Vào chụp</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
