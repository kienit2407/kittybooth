"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { HeroSkyAtmosphere } from "./HeroSkyAtmosphere";

export function LandingHeroSection() {
  return (
    <section
      className="relative overflow-hidden pt-24 pb-28 sm:pt-28 sm:pb-36"
      style={{
        background:
          "linear-gradient(180deg, var(--kb-sky-hero-top) 0%, var(--kb-sky-hero-mid) 52%, var(--kb-sky-hero-low) 100%)",
      }}
    >
      <HeroSkyAtmosphere />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.65rem,6.2vw,4.6rem)] leading-[1.02] font-extrabold tracking-tight text-[var(--kb-ink-deep)]">
            Chụp photobooth{" "}
            <em className="not-italic text-[var(--kb-strawberry)] sm:italic">
              cùng Kitty.
            </em>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed font-semibold text-[var(--kb-ink)] sm:text-lg">
            Đặt máy xuống, rủ bạn vào khung hình. Kitty đếm ngược, bật flash sáng
            màn hình và in trọn dải ảnh nét căng kèm hơn 240 khung idol miễn phí.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/studio"
              className="group inline-flex min-h-14 items-center gap-3 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-3 pl-6 font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
            >
              <StudioCameraNavIcon
                className="size-6"
                style={{
                  ["--ni-main" as string]: "var(--kb-butter)",
                  ["--ni-cut" as string]: "var(--kb-ink-deep)",
                  ["--ni-eye" as string]: "var(--kb-surface-card)",
                }}
              />
              <span>Vào buồng chụp</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-surface-card)] transition-transform group-hover:translate-x-0.5">
                <ArrowRightPillIcon className="size-4" />
              </span>
            </Link>

            <a
              href="#kho-khung"
              className="inline-flex min-h-14 items-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-6 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
            >
              Xem kho khung
            </a>
          </div>
        </div>

        {/* Iconic NyanEnglish-Spirit Stage: Giant Mochi Cat peeking over the cloud bank + floating tilted prints */}
        <div className="relative mx-auto mt-8 flex max-w-4xl items-end justify-center pt-4">
          {/* Left floating Polaroid preview */}
          <div className="hidden -rotate-6 rounded-[var(--kb-radius-card)] border-4 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)] p-1.5 shadow-[6px_6px_0_rgba(47,38,35,0.14)] md:block md:w-[220px] lg:w-[250px]">
            <Image
              src="/kittybooth-prints.webp"
              alt="Dải ảnh chụp nhóm KittyBooth"
              width={1402}
              height={1122}
              priority
              className="h-auto w-full rounded-[14px] object-cover"
            />
          </div>

          {/* Center Giant Mochi Kitty Mascot */}
          <div className="group relative z-20 -mb-14 sm:-mb-20">
            <KittyMascot
              expression="camera"
              size={250}
              className="kb-mascot-hop drop-shadow-[0_18px_24px_rgba(47,38,35,0.14)] sm:h-[310px] sm:w-[310px]"
            />
          </div>

          {/* Right playful floating mini strip card */}
          <div className="hidden rotate-6 rounded-[var(--kb-radius-card)] border-4 border-[var(--kb-surface-card)] bg-[var(--kb-butter-soft)] p-3.5 shadow-[6px_6px_0_rgba(47,38,35,0.14)] md:block md:w-[200px]">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--kb-ink-deep)]">
              <span>Dải 1×4 Hàn Quốc</span>
              <span className="rounded-full bg-[var(--kb-strawberry)] px-2 py-0.5 text-[10px] text-[var(--kb-surface-card)]">
                HD 2×
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <div className="aspect-[3/4] rounded-lg bg-[var(--kb-peach-soft)]" />
              <div className="aspect-[3/4] rounded-lg bg-[var(--kb-mint-soft)]" />
              <div className="aspect-[3/4] rounded-lg bg-[var(--kb-lavender-soft)]" />
              <div className="aspect-[3/4] rounded-lg bg-[var(--kb-strawberry-soft)]" />
            </div>
            <p className="mt-2 text-center font-[family-name:var(--font-display)] text-xs font-extrabold text-[var(--kb-ink-soft)]">
              3 · 2 · 1 · Cười lên nào!
            </p>
          </div>
        </div>
      </div>

      {/* Multi-layered Soft Cream Cloud Bank rising over the mascot bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-20 w-full sm:h-28"
      >
        <path
          d="M0,74 C110,18 230,24 350,64 C470,8 610,12 730,58 C860,10 1010,16 1135,62 C1255,20 1355,28 1440,56 L1440,130 L0,130 Z"
          fill="var(--kb-surface-card)"
          opacity="0.82"
        />
        <path
          d="M0,96 C150,46 310,66 470,88 C620,38 790,48 945,84 C1105,40 1280,52 1440,80 L1440,130 L0,130 Z"
          fill="var(--kb-paper)"
        />
      </svg>
    </section>
  );
}
