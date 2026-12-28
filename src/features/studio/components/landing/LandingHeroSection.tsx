"use client";

import Link from "next/link";

import type { CSSProperties } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { StudioEntryLink } from "../StudioEntryLink";
import { useRef } from "react";
import { CommunityEntranceIcon } from "@/components/icons/CommunityEntranceIcon";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { InteractiveKittyMascot } from "@/components/ui/InteractiveKittyMascot";
import { HeroSkyAtmosphere } from "./HeroSkyAtmosphere";

const HERO_STRIP_SHOTS = [
  { src: "/hero-strip-1.webp", alt: "Tạo dáng tai mèo KittyBooth" },
  { src: "/hero-strip-2.webp", alt: "Tạo dáng kính trái tim" },
  { src: "/hero-strip-3.webp", alt: "Tạo dáng áp má thân thiết" },
  { src: "/hero-strip-4.webp", alt: "Tạo dáng ôm cằm dễ thương" },
] as const;

function HeroStripReveal({ compact = false, play }: { compact?: boolean; play: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={play ? { y: [0, -24, -24, 0], opacity: [1, 0.82, 0.82, 1] } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.8, times: [0, 0.12, 0.3, 1], ease: [0.22, 1, 0.36, 1] }}
      data-kb-hero-print
    >
      <HeroStrip1x4Card compact={compact} />
    </motion.div>
  );
}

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
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stageSeen = useInView(stageRef, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const playPrint = stageSeen && !prefersReduced;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -22]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -32]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-24 pb-22 sm:pt-28 sm:pb-24"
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
            màn hình và in trọn dải ảnh nét căng cùng kho khung ảnh miễn phí.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-3.5">
            <StudioEntryLink
              href="/studio"
              className="kb-hover-icon-btn group inline-flex min-h-13 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-5 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:gap-3 sm:pr-3 sm:pl-6 sm:text-lg"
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
            </StudioEntryLink>

            <a
              href="#kho-khung"
              className="inline-flex min-h-13 items-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-5 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:px-6 sm:text-base"
            >
              Xem kho khung
            </a>
            <Link href="/community" className="kb-hover-icon-btn group inline-flex min-h-13 items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-mint-soft)] px-5 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-mint-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:text-base">
              <CommunityEntranceIcon className="size-6" style={{["--ni-main" as string]:"var(--kb-mint)",["--ni-soft" as string]:"var(--kb-butter)"}} /> Góc ảnh cộng đồng
            </Link>
          </div>
        </div>

        {/* Hero Visual Stage: Polaroid prints + Giant Mochi Cat + Authentic Vertical 1x4 Korean Strip */}
        <div ref={stageRef} data-kb-hero-stage className="relative mx-auto mt-6 flex max-w-4xl items-end justify-center gap-1 pt-2 sm:mt-5 sm:gap-6 sm:pt-2">
          {/* Left floating Polaroid preview (compact on Mobile, full on Desktop) */}
          <motion.div
            style={{ y: leftCardY }}
            className="-mr-4 mb-2 shrink-0 md:mr-0 md:mb-1"
          >
            <div
              style={{ "--float-dur": "5.4s", "--float-delay": "0s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <div className="w-[108px] -rotate-6 rounded-[14px] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)] p-1 shadow-[var(--kb-shadow-sticker)] transition-transform duration-300 hover:-rotate-3 md:w-[224px] md:rounded-[var(--kb-radius-card)] md:border-4 md:p-1.5 lg:w-[248px]">
                <Image
                  src="/kittybooth-prints.webp"
                  alt="Dải ảnh chụp nhóm KittyBooth"
                  width={1402}
                  height={1122}
                  priority
                  className="h-auto w-full rounded-[10px] object-cover md:rounded-[14px]"
                />
              </div>
            </div>
          </motion.div>

          {/* Center Giant Mochi Kitty Mascot (pet / hover for nhõng nhẽo purr + Nyan thought bubble) */}
          <div className="relative z-30 -mb-12 shrink-0 sm:-mb-16">
            <InteractiveKittyMascot
              expression="camera"
              size={172}
              className="drop-shadow-[0_18px_24px_rgba(47,38,35,0.14)] sm:h-[270px] sm:w-[270px]"
            />
            <motion.span
              aria-hidden="true"
              data-kb-hero-lens
              initial={false}
              animate={playPrint ? { opacity: [0, 0.88, 0], scale: [0.55, 1.15, 1.35] } : { opacity: 0, scale: 0.55 }}
              transition={{ duration: 0.32, times: [0, 0.3, 1], ease: "easeOut" }}
              className="pointer-events-none absolute top-[69%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <svg width="30" height="30" viewBox="0 0 32 32" className="size-5 sm:size-8" fill="var(--kb-surface-card)">
                <path d="M16 0C17.5 11 21 14.5 32 16C21 17.5 17.5 21 16 32C14.5 21 11 17.5 0 16C11 14.5 14.5 11 16 0Z" />
              </svg>
            </motion.span>
          </div>

          {/* Right Vertical 1x4 Korean Photo Strip (compact on Mobile, crisp full strip on Desktop) */}
          <motion.div style={{ y: rightCardY }} className="-ml-3 mb-1 shrink-0 md:hidden">
            <div
              style={{ "--float-dur": "6.1s", "--float-delay": "-2.2s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <HeroStripReveal compact play={playPrint} />
            </div>
          </motion.div>
          <motion.div style={{ y: rightCardY }} className="hidden shrink-0 md:block">
            <div
              style={{ "--float-dur": "6.1s", "--float-delay": "-2.2s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <HeroStripReveal play={playPrint} />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Back dreamy soft-blurred cloud sea (behind mascot for Nyan-style depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 overflow-hidden sm:h-44"
      >
        <div className="kb-cloud-band-back flex h-full w-[200%] blur-[7px]">
          {[0, 1].map((copy) => (
            <svg
              key={copy}
              viewBox="0 0 1440 200"
              preserveAspectRatio="none"
              className="h-full w-1/2 shrink-0"
            >
              <g fill="#ffffff" opacity="0.72">
                <circle cx="70" cy="140" r="88" />
                <circle cx="205" cy="122" r="96" />
                <circle cx="350" cy="144" r="82" />
                <circle cx="495" cy="116" r="102" />
                <circle cx="655" cy="140" r="86" />
                <circle cx="815" cy="118" r="98" />
                <circle cx="975" cy="142" r="84" />
                <circle cx="1130" cy="116" r="100" />
                <circle cx="1295" cy="138" r="88" />
                <circle cx="1410" cy="142" r="80" />
                <rect x="0" y="136" width="1440" height="64" />
              </g>
            </svg>
          ))}
        </div>
      </div>

      {/* Mid soft-feathered cloud puffs gently wrapping behind/beside mascot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-22 overflow-hidden sm:h-28"
      >
        <div className="kb-cloud-band-front flex h-full w-[200%] blur-[3px]">
          {[0, 1].map((copy) => (
            <svg
              key={copy}
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              className="h-full w-1/2 shrink-0"
            >
              <g fill="var(--kb-paper)" opacity="0.92">
                <circle cx="95" cy="126" r="76" />
                <circle cx="255" cy="114" r="84" />
                <circle cx="430" cy="128" r="74" />
                <circle cx="605" cy="112" r="86" />
                <circle cx="785" cy="126" r="76" />
                <circle cx="965" cy="114" r="84" />
                <circle cx="1145" cy="128" r="74" />
                <circle cx="1325" cy="116" r="84" />
                <rect x="0" y="112" width="1440" height="48" />
              </g>
            </svg>
          ))}
        </div>
      </div>

      {/* Seamless warm paper ground mist blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-6 sm:h-8"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, var(--kb-paper) 82%)",
        }}
      />
    </section>
  );
}
