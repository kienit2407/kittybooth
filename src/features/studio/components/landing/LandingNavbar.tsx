"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#che-do", label: "Chế độ chụp" },
  { href: "#tinh-nang", label: "Tính năng" },
  { href: "#kho-khung", label: "Kho khung" },
  { href: "#hoi-dap", label: "Hỏi đáp" },
] as const;

export function LandingNavbar({ galleryCount }: { galleryCount: number | null }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[var(--z-header)] px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-3 transition-all duration-300 ease-[var(--kb-ease-smooth)]",
          scrolled
            ? "rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/95 px-4 py-2 shadow-[0_12px_32px_-16px_rgba(53,40,36,0.28)] backdrop-blur-md sm:px-6"
            : "rounded-[var(--kb-radius-pill)] border border-transparent bg-transparent px-2 py-2 sm:px-4",
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-btn-neutral)]">
            <StudioCameraNavIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
            />
          </div>
          <span className="text-lg font-black tracking-tight text-[var(--kb-ink-deep)]">
            KittyBooth
          </span>
        </Link>

        <nav
          aria-label="Điều hướng trang chủ"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-extrabold text-[var(--kb-ink)] transition-colors hover:text-[var(--kb-strawberry-deep)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/gallery"
            className="group inline-flex min-h-10 items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[1px] sm:px-3.5 sm:text-sm"
          >
            <GalleryAlbumNavIcon
              className="h-4 w-4"
              style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
            />
            <span className="hidden sm:inline">Ảnh đã chụp</span>
            {galleryCount !== null && galleryCount > 0 && (
              <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-1.5 py-0.5 text-[10px] font-black text-[var(--kb-strawberry-fg)]">
                {galleryCount}
              </span>
            )}
          </Link>

          <Link
            href="/studio"
            className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] px-4 text-xs font-extrabold text-[var(--kb-surface-card)] shadow-[0_3px_0_rgba(35,25,22,0.35)] transition-transform hover:brightness-110 active:translate-y-[1px] sm:text-sm"
          >
            Vào chụp
          </Link>

          <Link
            href="/admin"
            aria-label="Trang quản trị"
            className="hidden h-10 w-10 items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/90 text-[var(--kb-ink-soft)] transition-colors hover:text-[var(--kb-ink-deep)] lg:inline-flex"
          >
            <AdminShieldNavIcon
              className="h-4 w-4"
              style={{ ["--ni-main" as string]: "var(--kb-lavender)" }}
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
