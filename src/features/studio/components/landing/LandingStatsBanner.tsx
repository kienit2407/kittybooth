"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { InteractiveKittyMascot } from "@/components/ui/InteractiveKittyMascot";

export interface LandingLiveStats {
  readonly frameCount: number;
  readonly poseCount: number;
  readonly stickerCount: number;
  readonly fontCount: number;
}

function useCountUp(target: number, active: boolean, durationMs = 1350): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, target, durationMs]);

  return value;
}

export function LandingStatsBanner({ stats }: { stats: LandingLiveStats }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animatedFrames = useCountUp(stats.frameCount, visible, 1450);
  const animatedPoses = useCountUp(stats.poseCount, visible, 1200);
  const animatedStickers = useCountUp(stats.stickerCount, visible, 1100);
  const animatedFonts = useCountUp(stats.fontCount, visible, 1000);

  return (
    <section
      ref={sectionRef}
      aria-label="Thống kê kho tài nguyên KittyBooth"
      className="mx-auto max-w-6xl px-5 pt-10 pb-4 sm:px-6 sm:pt-14"
    >
      <div
        style={{
          ["--kb-bento-edge" as string]: "var(--kb-butter-deep)",
          background:
            "linear-gradient(132deg, var(--kb-butter) 0%, var(--kb-butter-soft) 56%, var(--kb-peach-soft) 100%)",
        }}
        className="kb-bento-card kb-bento-glaze relative overflow-hidden p-6 sm:p-8 lg:p-9"
      >
        {/* Layered drifting soft-blurred Nyan clouds & twinkling sparkles inside the spotlight card */}
        <DriftingCloudLayer
          variant="card"
          speed={28}
          delay={-4}
          opacityClassName="opacity-65"
          blurClassName="blur-[3px]"
          sparkles
        />
        <DriftingCloudLayer
          variant="card"
          speed={44}
          delay={-19}
          reverse
          opacityClassName="opacity-35"
          blurClassName="blur-[5px]"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-7 lg:grid-cols-[1.15fr_1fr]">
          {/* Left Nyan Editorial Spotlight */}
          <div className="max-w-lg text-left">
            <span className="inline-flex items-center rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/12 px-3 py-1 text-xs font-extrabold text-[var(--kb-ink-deep)]">
              Kho khung KittyBooth
            </span>

            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-extrabold tracking-tight text-[var(--kb-ink-deep)] sm:text-[42px]">
              <span className="kb-tabular text-[var(--kb-strawberry-deep)]">
                {animatedFrames}+
              </span>{" "}
              khung ảnh sẵn sàng chụp.
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed font-semibold text-[var(--kb-ink)] sm:text-[15px]">
              Dải 1×4 Hàn Quốc, lưới 2×2, 2×3, khung chụp cùng Idol và các mẫu do cộng đồng đóng góp.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#kho-khung"
                className="kb-hover-icon-btn group inline-flex min-h-12 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-5 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:text-base"
              >
                <span>Xem kho khung</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-surface-card)] transition-transform group-hover:translate-x-0.5">
                  <ArrowRightPillIcon className="size-3.5" />
                </span>
              </a>
            </div>
          </div>

          {/* Right Tilted Nyan Stationery Mini-Cards + Peeking Interactive Kitty */}
          <div className="relative flex flex-col items-center lg:items-end">
            <div className="grid w-full grid-cols-3 gap-2.5 sm:gap-3.5">
              <div
                style={{ "--float-dur": "4.6s", "--float-delay": "0s" } as CSSProperties}
                className="kb-float-gentle"
              >
                <div className="kb-hover-icon-btn group -rotate-2 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/96 p-3.5 text-center shadow-[var(--kb-shadow-sticker)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 sm:p-4">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-2xl bg-[var(--kb-peach-soft)]">
                    <PoseGuideIcon className="size-6" />
                  </div>
                  <p className="kb-tabular mt-2.5 font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-ink-deep)] sm:text-3xl">
                    {animatedPoses}+
                  </p>
                  <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)] sm:text-xs">
                    Mẫu tạo dáng
                  </p>
                </div>
              </div>

              <div
                style={{ "--float-dur": "5.2s", "--float-delay": "-1.4s" } as CSSProperties}
                className="kb-float-gentle translate-y-1.5"
              >
                <div className="kb-hover-icon-btn group rotate-1 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/96 p-3.5 text-center shadow-[var(--kb-shadow-sticker)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 sm:p-4">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-2xl bg-[var(--kb-lavender-soft)]">
                    <EditorStickerTabIcon className="size-6" />
                  </div>
                  <p className="kb-tabular mt-2.5 font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-ink-deep)] sm:text-3xl">
                    {animatedStickers}
                  </p>
                  <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)] sm:text-xs">
                    Nhãn vẽ tay
                  </p>
                </div>
              </div>

              <div
                style={{ "--float-dur": "4.9s", "--float-delay": "-2.6s" } as CSSProperties}
                className="kb-float-gentle"
              >
                <div className="kb-hover-icon-btn group -rotate-1 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/96 p-3.5 text-center shadow-[var(--kb-shadow-sticker)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 sm:p-4">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-2xl bg-[var(--kb-mint-soft)]">
                    <EditorTextTabIcon className="size-6" />
                  </div>
                  <p className="kb-tabular mt-2.5 font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-ink-deep)] sm:text-3xl">
                    {animatedFonts}
                  </p>
                  <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)] sm:text-xs">
                    Font tiếng Việt
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 hidden lg:block">
              <InteractiveKittyMascot
                expression="happy"
                size={68}
                wrapperClassName="-mb-12 mr-2"
                bubbleOffsetClassName="-top-11"
                thoughts={[
                  "Thật nhiều khung xinh á~",
                  "Chụp thử liền đuyy~",
                  "Xoa đầu tui nữa đi ♡",
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
