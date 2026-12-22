"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { PawTrailDecorIcon } from "@/components/icons/PawTrailDecorIcon";
import {
  KittyMascot,
  type MascotExpression,
} from "@/components/ui/KittyMascot";

const EXPRESSIONS: readonly MascotExpression[] = [
  "camera",
  "happy",
  "peek",
  "sleepy",
];

interface LandingHeroSectionProps {
  totalFramesCount: number | null;
  galleryCount: number | null;
}

export function LandingHeroSection({
  totalFramesCount,
  galleryCount,
}: LandingHeroSectionProps) {
  const [exprIndex, setExprIndex] = useState(0);
  const currentExpression = EXPRESSIONS[exprIndex] ?? "camera";

  return (
    <section className="relative flex min-h-[84dvh] w-full items-center overflow-hidden bg-gradient-to-b from-[var(--kb-paper)] via-[var(--kb-peach-soft)]/70 to-[var(--kb-butter-soft)]/80 pt-24 pb-24 lg:min-h-[88dvh] lg:pt-28 lg:pb-28">
      {/* Ambient soft clouds & pastel sun glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-80 w-80 rounded-full bg-[var(--kb-butter)]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-28 -left-20 h-72 w-72 rounded-full bg-[var(--kb-strawberry-soft)]/70 blur-3xl"
      />

      {/* Right viewport paw-print trail accent (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 right-5 hidden flex-col gap-6 text-[var(--kb-peach-deep)]/35 xl:flex"
      >
        <PawTrailDecorIcon className="h-5 w-5 -rotate-12" />
        <PawTrailDecorIcon className="ml-3 h-5 w-5 rotate-12" />
        <PawTrailDecorIcon className="h-5 w-5 -rotate-6" />
        <PawTrailDecorIcon className="ml-3 h-5 w-5 rotate-6" />
      </div>

      {/* Main fullwidth hero content container (max-w-6xl, no cramped card box) */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6">
        {/* Left: Bold Display Headline & Tactile Pill CTAs */}
        <div className="text-center lg:col-span-7 lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/90 px-3.5 py-1.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-soft)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--kb-strawberry)]"
            />
            <span>
              {totalFramesCount !== null
                ? `${totalFramesCount}+ khung Idol & Pastel • 100% miễn phí`
                : "Photobooth Pastel Online • 100% miễn phí"}
            </span>
          </div>

          <h1 className="mt-5 text-4xl leading-[1.06] font-black tracking-tight text-[var(--kb-ink-deep)] sm:text-5xl lg:text-[58px]">
            Cùng KittyBooth
            <span className="mt-1 block text-[var(--kb-strawberry)]">
              Chụp ảnh xinh hết nấc
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed font-bold text-[var(--kb-ink-soft)] sm:text-lg lg:mx-0">
            Mở trình duyệt là vào buồng chụp ngay — khung ảnh Idol trong suốt, 14 filter Hàn Quốc, chữ Việt, sticker kéo thả và in ảnh HD riêng tư trên máy bạn.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              href="/studio"
              className="group inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] pr-3 pl-6 text-base font-black text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-[transform,box-shadow,filter] duration-[var(--kb-dur-fast)] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)] sm:w-auto"
            >
              <span>Vào chụp ngay</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kb-surface-card)] text-[var(--kb-strawberry-deep)] transition-transform group-hover:translate-x-0.5">
                <ArrowRightPillIcon className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/gallery"
              className="group inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[var(--kb-radius-pill)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-5 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:w-auto"
            >
              <GalleryAlbumNavIcon
                className="h-5 w-5"
                style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
              />
              <span>Ảnh đã chụp</span>
              {galleryCount !== null && (
                <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-ink-deep)]">
                  {galleryCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Right: Oversized Interactive Mascot + Floating Photobooth Strips */}
        <div className="relative flex items-center justify-center lg:col-span-5">
          {/* Decorative tilted photobooth strip left */}
          <div
            aria-hidden="true"
            className="hidden -rotate-6 flex-col gap-1.5 rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] p-2 shadow-[0_18px_36px_-18px_rgba(53,40,36,0.32)] sm:flex"
          >
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-strawberry-soft)]" />
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-butter-soft)]" />
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-mint-soft)]" />
            <p className="pt-0.5 text-center text-[9px] font-black tracking-wider text-[var(--kb-ink-soft)] uppercase">
              KittyBooth
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExprIndex((idx) => (idx + 1) % EXPRESSIONS.length)}
            aria-label="Chạm vào mèo KittyBooth để đổi biểu cảm"
            className="group relative z-10 -mx-3 cursor-pointer rounded-full p-2 transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <KittyMascot
              expression={currentExpression}
              size={250}
              className="h-52 w-52 sm:h-64 sm:w-64 lg:h-[300px] lg:w-[300px]"
            />
            <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 py-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)] shadow-sm">
              Chạm vào mèo để đổi biểu cảm
            </span>
          </button>

          {/* Decorative tilted photobooth strip right */}
          <div
            aria-hidden="true"
            className="hidden rotate-6 flex-col gap-1.5 rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-butter)] p-2 shadow-[0_18px_36px_-18px_rgba(53,40,36,0.32)] sm:flex"
          >
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-surface-card)]/90" />
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-peach-soft)]" />
            <div className="h-14 w-20 rounded-[var(--kb-radius-sm)] bg-[var(--kb-lavender-soft)]" />
            <p className="pt-0.5 text-center text-[9px] font-black tracking-wider text-[var(--kb-ink-deep)] uppercase">
              HD 2×
            </p>
          </div>
        </div>
      </div>

      {/* Layered bottom pastel cloud horizon transitioning seamlessly into Section 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden sm:h-20"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,72 C120,24 240,24 360,64 C480,104 600,18 740,56 C880,94 1020,20 1160,58 C1280,90 1370,40 1440,58 L1440,120 L0,120 Z"
            fill="var(--kb-paper-grid)"
            opacity="0.7"
          />
          <path
            d="M0,88 C160,44 300,96 480,68 C660,40 820,98 1020,66 C1180,40 1320,86 1440,68 L1440,120 L0,120 Z"
            fill="var(--kb-paper)"
          />
        </svg>
      </div>
    </section>
  );
}
