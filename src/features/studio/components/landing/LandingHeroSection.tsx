"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { HeroSkyAtmosphere } from "./HeroSkyAtmosphere";

const HERO_STRIP_SHOTS = [
  { src: "/hero-strip-1.webp", alt: "Tạo dáng tai mèo KittyBooth" },
  { src: "/hero-strip-2.webp", alt: "Tạo dáng kính trái tim" },
  { src: "/hero-strip-3.webp", alt: "Tạo dáng áp má thân thiết" },
  { src: "/hero-strip-4.webp", alt: "Tạo dáng ôm cằm dễ thương" },
] as const;

function HeroStrip1x4Card({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "w-[88px] rotate-6 rounded-[14px] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-butter-soft)] p-1.5 shadow-[var(--kb-shadow-sticker)]"
          : "w-[158px] rotate-6 rounded-[var(--kb-radius-card)] border-4 border-[var(--kb-surface-card)] bg-[var(--kb-butter-soft)] p-2 shadow-[var(--kb-shadow-sticker)] lg:w-[166px] lg:p-2.5"
      }
    >
      <div
        className={
          compact
            ? "mb-1 flex items-center justify-between gap-1 text-[8px] font-extrabold text-[var(--kb-ink-deep)]"
            : "mb-1.5 flex items-center justify-between gap-1 text-[10px] font-extrabold text-[var(--kb-ink-deep)]"
        }
      >
        <span className="whitespace-nowrap">
          {compact ? "Dải 1×4" : "Dải 1×4 Hàn Quốc"}
        </span>
        <span
          className={
            compact
              ? "shrink-0 rounded-full bg-[var(--kb-strawberry)] px-1.5 py-0.5 text-[6.5px] text-[var(--kb-surface-card)]"
              : "shrink-0 rounded-full bg-[var(--kb-strawberry)] px-1.5 py-0.5 text-[8.5px] text-[var(--kb-surface-card)]"
          }
        >
          HD 2×
        </span>
      </div>

      <div className={compact ? "flex flex-col gap-1" : "flex flex-col gap-1.5"}>
        {HERO_STRIP_SHOTS.map((shot) => (
          <div
            key={shot.src}
            className={
              compact
                ? "relative aspect-[3/2] w-full overflow-hidden rounded-[6px] bg-[var(--kb-paper-grid)]"
                : "relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[var(--kb-paper-grid)]"
            }
          >
            <Image
              src={shot.src}
              alt={shot.alt}
              width={480}
              height={320}
              priority
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      <p
        className={
          compact
            ? "mt-1 text-center font-[family-name:var(--font-display)] text-[7px] font-extrabold text-[var(--kb-ink-soft)]"
            : "mt-1.5 text-center font-[family-name:var(--font-display)] text-[10.5px] font-extrabold text-[var(--kb-ink-soft)]"
        }
      >
        3 · 2 · 1 · Cười lên nào!
      </p>
    </div>
  );
}

export function LandingHeroSection() {
  return (
    <section
      className="relative overflow-hidden pt-20 pb-22 sm:pt-24 sm:pb-24"
      style={{
        background:
          "linear-gradient(180deg, var(--kb-sky-hero-top) 0%, var(--kb-sky-hero-mid) 52%, var(--kb-sky-hero-low) 100%)",
      }}
    >
      <HeroSkyAtmosphere />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.45rem,6vw,4.35rem)] leading-[1.03] font-extrabold tracking-tight text-[var(--kb-ink-deep)]">
            Chụp photobooth{" "}
            <em className="not-italic text-[var(--kb-strawberry-deep)] sm:italic">
              cùng Kitty.
            </em>
          </h1>

          <p className="mx-auto mt-3.5 max-w-xl text-[15px] leading-relaxed font-semibold text-[var(--kb-ink)] sm:mt-3.5 sm:text-lg">
            Đặt máy xuống, rủ bạn vào khung hình. Kitty đếm ngược, bật flash sáng
            màn hình và in trọn dải ảnh nét căng kèm hơn 240 khung idol miễn phí.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-3.5">
            <Link
              href="/studio"
              className="group inline-flex min-h-13 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-5 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:gap-3 sm:pr-3 sm:pl-6 sm:text-lg"
            >
              <StudioCameraNavIcon
                className="size-5 sm:size-6"
                style={{
                  ["--ni-main" as string]: "var(--kb-butter)",
                  ["--ni-cut" as string]: "var(--kb-ink-deep)",
                  ["--ni-eye" as string]: "var(--kb-surface-card)",
                }}
              />
              <span>Vào buồng chụp</span>
              <span className="flex size-8 items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-surface-card)] transition-transform group-hover:translate-x-0.5 sm:size-9">
                <ArrowRightPillIcon className="size-4" />
              </span>
            </Link>

            <a
              href="#kho-khung"
              className="inline-flex min-h-13 items-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-5 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:px-6 sm:text-base"
            >
              Xem kho khung
            </a>
          </div>
        </div>

        {/* Hero Visual Stage: Polaroid prints + Giant Mochi Cat + Authentic Vertical 1x4 Korean Strip */}
        <div className="relative mx-auto mt-6 flex max-w-4xl items-end justify-center gap-1 pt-2 sm:mt-5 sm:gap-6 sm:pt-2">
          {/* Left floating Polaroid preview (compact on Mobile, full on Desktop) */}
          <div className="-mr-4 mb-2 w-[108px] shrink-0 -rotate-6 rounded-[14px] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)] p-1 shadow-[var(--kb-shadow-sticker)] md:mr-0 md:mb-1 md:w-[224px] md:rounded-[var(--kb-radius-card)] md:border-4 md:p-1.5 lg:w-[248px]">
            <Image
              src="/kittybooth-prints.webp"
              alt="Dải ảnh chụp nhóm KittyBooth"
              width={1402}
              height={1122}
              priority
              className="h-auto w-full rounded-[10px] object-cover md:rounded-[14px]"
            />
          </div>

          {/* Center Giant Mochi Kitty Mascot */}
          <div className="group relative z-20 -mb-12 shrink-0 sm:-mb-16">
            <KittyMascot
              expression="camera"
              size={172}
              className="kb-mascot-hop drop-shadow-[0_18px_24px_rgba(47,38,35,0.14)] sm:h-[270px] sm:w-[270px]"
            />
          </div>

          {/* Right Vertical 1x4 Korean Photo Strip (compact on Mobile, crisp full strip on Desktop) */}
          <div className="-ml-3 mb-1 shrink-0 md:hidden">
            <HeroStrip1x4Card compact />
          </div>
          <div className="hidden shrink-0 md:block">
            <HeroStrip1x4Card />
          </div>
        </div>
      </div>

      {/* Back drifting cloud bank (behind mascot for parallax depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 overflow-hidden sm:h-32"
      >
        <div className="kb-cloud-band-back flex h-full w-[200%]">
          {[0, 1].map((copy) => (
            <svg
              key={copy}
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              className="h-full w-1/2 shrink-0"
            >
              <path
                d="M0,96 C90,34 190,40 270,84 C360,18 490,22 580,76 C680,14 820,24 910,80 C1010,20 1150,24 1240,78 C1320,34 1390,46 1440,96 L1440,160 L0,160 Z"
                fill="var(--kb-surface-card)"
                opacity="0.72"
              />
            </svg>
          ))}
        </div>
      </div>

      {/* Front drifting cloud bank (in front of mascot lower belly) + seamless transition to warm paper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 overflow-hidden sm:h-24"
      >
        <div className="kb-cloud-band-front flex h-full w-[200%]">
          {[0, 1].map((copy) => (
            <svg
              key={copy}
              viewBox="0 0 1440 130"
              preserveAspectRatio="none"
              className="h-full w-1/2 shrink-0"
            >
              <path
                d="M0,84 C120,26 260,44 380,74 C510,20 670,32 790,72 C920,22 1080,36 1210,72 C1310,36 1390,48 1440,84 L1440,130 L0,130 Z"
                fill="var(--kb-paper)"
              />
            </svg>
          ))}
        </div>
      </div>
    </section>
  );
}
