"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";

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
      // Smooth easeOutExpo curve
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
      <div className="relative overflow-hidden rounded-[var(--kb-radius-bento)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-6 shadow-[var(--kb-shadow-soft)] sm:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* Primary Hero Frame Counter */}
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <div className="flex shrink-0 items-center justify-center rounded-[var(--kb-radius-card)] bg-[var(--kb-strawberry-soft)]/70 px-5 py-4">
              <span className="kb-tabular font-[family-name:var(--font-display)] text-5xl leading-none font-extrabold tracking-tight text-[var(--kb-strawberry)] sm:text-7xl">
                {animatedFrames}
                <span className="text-[var(--kb-butter-deep)]">+</span>
              </span>
            </div>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--kb-ink-deep)]">
                Cập nhật liên tục
              </span>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl leading-tight font-extrabold text-[var(--kb-ink-deep)] sm:text-3xl">
                Khung ảnh sẵn sàng chụp.
              </h2>
              <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)] sm:text-sm">
                Từ dải 1×4 Hàn Quốc, lưới 2×2, 2×3 đến khung Idol & khung cộng đồng đóng góp.
              </p>
              <a
                href="#kho-khung"
                className="group mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--kb-strawberry-deep)] hover:text-[var(--kb-strawberry)]"
              >
                <span>Khám phá kho khung ngay</span>
                <ArrowRightPillIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Supporting Live Metrics */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5 text-center">
              <p className="kb-tabular font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-peach-deep)] sm:text-3xl">
                {animatedPoses}+
              </p>
              <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
                Mẫu tạo dáng
              </p>
            </div>

            <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5 text-center">
              <p className="kb-tabular font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-lavender)] sm:text-3xl">
                {animatedStickers}
              </p>
              <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
                Nhãn vẽ tay
              </p>
            </div>

            <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5 text-center">
              <p className="kb-tabular font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold text-[var(--kb-mint)] sm:text-3xl">
                {animatedFonts}
              </p>
              <p className="mt-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
                Font tiếng Việt
              </p>
            </div>
          </div>
        </div>

        <KittyMascot
          expression="peek"
          size={58}
          className="pointer-events-none absolute right-5 -bottom-4 hidden opacity-90 lg:block"
        />
      </div>
    </section>
  );
}
