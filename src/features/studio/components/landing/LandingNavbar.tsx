"use client";

import Link from "next/link";
import { StudioEntryLink } from "../StudioEntryLink";
import { useEffect, useState } from "react";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import { ContributeFrameDialog } from "../community/ContributeFrameDialog";

interface LandingNavbarProps {
  galleryCount: number;
}

export function LandingNavbar({ galleryCount }: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [contributeOpen, setContributeOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--z-header)] px-2.5 transition-all duration-300 sm:px-6",
        scrolled ? "pt-2.5 sm:pt-3" : "pt-3 sm:pt-4",
      )}
    >
      <nav
        aria-label="Điều hướng chính"
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between gap-1.5 px-2.5 transition-all duration-300 sm:h-15 sm:gap-3 sm:px-4",
          scrolled
            ? "max-w-4xl rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 shadow-[var(--kb-shadow-soft)] backdrop-blur-md"
            : "rounded-[var(--kb-radius-pill)] bg-transparent",
        )}
      >
        <Link
          href="/"
          className="group flex min-h-10 shrink-0 items-center gap-1.5 font-[family-name:var(--font-display)] text-[17px] font-extrabold tracking-tight text-[var(--kb-ink-deep)] sm:min-h-11 sm:gap-2 sm:text-2xl"
        >
          <KittyMascot
            expression="peek"
            size={28}
            className="translate-y-0.5 sm:h-[38px] sm:w-[38px]"
          />
          <span>
            kitty<span className="text-[var(--kb-strawberry)]">booth</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <a
            href="#kho-khung"
            className="hidden min-h-11 items-center rounded-[var(--kb-radius-pill)] px-3.5 text-sm font-bold text-[var(--kb-ink)] transition-colors hover:bg-[var(--kb-surface-card)]/80 hover:text-[var(--kb-ink-deep)] md:inline-flex"
          >
            Kho khung
          </a>

          <button
            type="button"
            onClick={() => setContributeOpen(true)}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry)]/35 bg-[var(--kb-strawberry-soft)]/90 px-2 text-[11px] font-extrabold text-[var(--kb-strawberry-deep)] transition-colors hover:bg-[var(--kb-strawberry)] hover:text-[var(--kb-strawberry-fg)] sm:min-h-11 sm:px-3.5 sm:text-sm"
          >
            <span className="sm:hidden">Góp khung</span>
            <span className="hidden sm:inline">Đóng góp khung</span>
          </button>

          <Link
            href="/gallery"
            aria-label="Ảnh của bạn"
            className="kb-hover-icon-btn group inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-2.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px] sm:min-h-11 sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <GalleryAlbumNavIcon className="size-[18px] sm:size-5" />
            <span className="hidden sm:inline">Ảnh của bạn</span>
            {galleryCount > 0 && (
              <span className="kb-tabular inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[var(--kb-butter)] px-1 text-[10px] font-extrabold text-[var(--kb-butter-fg)] sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px]">
                {galleryCount}
              </span>
            )}
          </Link>

          <StudioEntryLink
            href="/studio"
            className="kb-hover-icon-btn group inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-2.5 text-[11px] font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm"
          >
            <StudioCameraNavIcon
              className="size-4 sm:size-5"
              style={{
                ["--ni-main" as string]: "var(--kb-surface-card)",
                ["--ni-cut" as string]: "var(--kb-strawberry)",
              }}
            />
            <span>Vào chụp</span>
          </StudioEntryLink>
        </div>
      </nav>

      <ContributeFrameDialog
        open={contributeOpen}
        onOpenChange={setContributeOpen}
      />
    </header>
  );
}
