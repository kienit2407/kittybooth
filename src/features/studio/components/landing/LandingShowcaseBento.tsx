"use client";

import type { CSSProperties } from "react";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { getColorFilterPreset } from "../../core/color-filters";
import type { ColorFilterId } from "../../core/editor-types";

const SHOWCASE_FILTER_IDS: readonly ColorFilterId[] = [
  "pastel-peach",
  "milk-tea",
  "seoul-clean",
  "butter-cream",
  "rosy-glow",
  "classic-bw",
];

const SHOWCASE_FILTERS = SHOWCASE_FILTER_IDS.map((id) =>
  getColorFilterPreset(id),
);

export function LandingShowcaseBento() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-5xl">
          KittyBooth có gì.
        </h2>
        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)] sm:text-base">
          Mọi công cụ nhỏ đều được chăm chút để ảnh chụp ở nhà đẹp như ngoài tiệm.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Card 1: Auto sequence + Fill Light */}
        <article
          style={{ ["--kb-bento-edge" as string]: "var(--kb-peach-deep)" }}
          className="kb-bento-card kb-bento-glaze group relative flex flex-col justify-between overflow-hidden bg-[var(--kb-peach-soft)] p-6"
        >
          <DriftingCloudLayer
            variant="card"
            speed={34}
            delay={-5}
            opacityClassName="opacity-50"
            blurClassName="blur-[4px]"
          />
          <div className="relative z-10">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
              Chụp liên tiếp & Đèn flash màn hình
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[var(--kb-ink-soft)]">
              Hẹn giờ 3s, 5s hoặc 10s, đánh sáng màn hình lúc thiếu sáng và cho chụp lại riêng từng ô chưa ưng.
            </p>
          </div>
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <div
              style={{ "--float-dur": "4.8s", "--float-delay": "0s" } as CSSProperties}
              className="kb-float-gentle w-full max-w-[310px]"
            >
              <div className="-rotate-2 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-sticker)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">
                <div className="flex items-center justify-between text-xs font-extrabold text-[var(--kb-ink-soft)]">
                  <span>Đếm ngược tự động</span>
                  <span className="kb-tabular rounded-full bg-[var(--kb-strawberry)] px-2.5 py-0.5 text-[var(--kb-surface-card)]">
                    3 / 4 tấm
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className={
                        slot <= 3
                          ? "flex aspect-[3/4] items-center justify-center rounded-xl bg-[var(--kb-butter-soft)] font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)]"
                          : "kb-slot-pulse flex aspect-[3/4] items-center justify-center rounded-xl border-2 border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/60 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-strawberry)]"
                      }
                    >
                      {slot}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Card 2: 14 Korean Filters + WebGL Beauty (Synced 100% with color-filters.ts) */}
        <article
          style={{ ["--kb-bento-edge" as string]: "var(--kb-butter-deep)" }}
          className="kb-bento-card kb-bento-glaze group relative flex flex-col justify-between overflow-hidden bg-[var(--kb-butter-soft)] p-6"
        >
          <DriftingCloudLayer
            variant="card"
            speed={38}
            delay={-14}
            reverse
            opacityClassName="opacity-50"
            blurClassName="blur-[4px]"
          />
          <div className="relative z-10">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
              14 bộ lọc Hàn Quốc & Làm đẹp WebGL
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[var(--kb-ink-soft)]">
              Mịn da nhẹ, nâng tông sáng hồng chạy trực tiếp trên GPU 60fps, xem trước màu ảnh ngay khi chụp.
            </p>
          </div>
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <div
              style={{ "--float-dur": "5.3s", "--float-delay": "-1.6s" } as CSSProperties}
              className="kb-float-gentle w-full max-w-[310px]"
            >
              <div className="rotate-2 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-sticker)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">
                <div className="flex flex-wrap gap-1.5">
                  {SHOWCASE_FILTERS.map((preset, i) => (
                    <span
                      key={preset.id}
                      className={
                        i === 0
                          ? "rounded-full bg-[var(--kb-strawberry)] px-3 py-1 text-xs font-extrabold text-[var(--kb-surface-card)]"
                          : "rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-1 text-xs font-bold text-[var(--kb-ink)]"
                      }
                    >
                      {preset.label}
                    </span>
                  ))}
                </div>
                <div className="mt-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[var(--kb-ink-soft)]">
                    <span>Mịn da tự nhiên</span>
                    <span className="kb-tabular text-[var(--kb-ink-deep)]">45%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--kb-paper-deep)]">
                    <div className="kb-beauty-breathe h-full w-[58%] rounded-full bg-[var(--kb-strawberry)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Card 3: Vietnamese Fonts & Stickers */}
        <article
          style={{ ["--kb-bento-edge" as string]: "var(--kb-mint-deep)" }}
          className="kb-bento-card kb-bento-glaze group relative flex flex-col justify-between overflow-hidden bg-[var(--kb-mint-soft)] p-6"
        >
          <DriftingCloudLayer
            variant="card"
            speed={36}
            delay={-22}
            opacityClassName="opacity-50"
            blurClassName="blur-[4px]"
          />
          <div className="relative z-10">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
              32 phông chữ tiếng Việt & Nhãn dán mèo
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[var(--kb-ink-soft)]">
              Viết lời nhắn kỷ niệm, kéo xoay nhãn dán trực tiếp lên dải ảnh và đóng dấu ngày chụp tự động.
            </p>
          </div>
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <div
              style={{ "--float-dur": "5.0s", "--float-delay": "-2.8s" } as CSSProperties}
              className="kb-float-gentle w-full max-w-[310px]"
            >
              <div className="-rotate-1 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-sticker)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">
                <div className="relative flex items-center justify-between rounded-xl bg-[var(--kb-butter-soft)] px-3.5 py-2.5">
                  <span className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)]">
                    Cuối tuần đi chơi nè!
                  </span>
                  <span className="kb-tabular rounded-md bg-[var(--kb-surface-card)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--kb-strawberry)]">
                    23.12
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="kb-sparkle-twinkle pointer-events-none absolute -top-2 -right-2 size-4"
                  >
                    <path
                      d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
                      fill="var(--kb-butter-deep)"
                    />
                  </svg>
                </div>
                <div className="mt-2.5 flex gap-2 text-[11px] font-extrabold text-[var(--kb-ink-deep)]">
                  <span className="rounded-lg bg-[var(--kb-peach-soft)] px-2.5 py-1">
                    Màu giấy kem
                  </span>
                  <span className="rounded-lg bg-[var(--kb-mint-soft)] px-2.5 py-1">
                    48 nhãn dán SVG
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Card 4: Print Reveal, HD PNG, Story & QR */}
        <article
          style={{ ["--kb-bento-edge" as string]: "var(--kb-lavender-deep)" }}
          className="kb-bento-card kb-bento-glaze group relative flex flex-col justify-between overflow-hidden bg-[var(--kb-lavender-soft)] p-6"
        >
          <DriftingCloudLayer
            variant="card"
            speed={40}
            delay={-9}
            reverse
            opacityClassName="opacity-50"
            blurClassName="blur-[4px]"
          />
          <div className="relative z-10">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
              In ảnh HD, Story 9:16 & Quét QR 24 giờ
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[var(--kb-ink-soft)]">
              Chụp trên máy tính rồi quét mã QR tải thẳng về điện thoại không giảm nét, kèm bản lưu riêng tư trên máy.
            </p>
          </div>
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <div
              style={{ "--float-dur": "4.7s", "--float-delay": "-0.9s" } as CSSProperties}
              className="kb-float-gentle w-full max-w-[310px]"
            >
              <div className="flex rotate-2 items-center justify-between gap-2 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-sticker)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">
                <div className="flex flex-col gap-2">
                  <span className="rounded-full bg-[var(--kb-strawberry)] px-3.5 py-1 text-center text-xs font-extrabold text-[var(--kb-surface-card)]">
                    Tải HD PNG
                  </span>
                  <span className="rounded-full bg-[var(--kb-butter)] px-3.5 py-1 text-center text-xs font-extrabold text-[var(--kb-butter-fg)]">
                    Xuất Story 9:16
                  </span>
                </div>
                <div className="relative flex flex-col items-center overflow-hidden rounded-xl border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2">
                  <div className="relative grid grid-cols-3 gap-1">
                    {[1, 1, 0, 1, 0, 1, 0, 1, 1].map((bit, idx) => (
                      <span
                        key={idx}
                        className={
                          bit
                            ? "size-2.5 rounded-[2px] bg-[var(--kb-ink-deep)]"
                            : "size-2.5 rounded-[2px] bg-[var(--kb-paper-grid)]"
                        }
                      />
                    ))}
                    <span
                      aria-hidden="true"
                      className="kb-qr-scan pointer-events-none absolute inset-x-0 top-0 h-[3px] rounded-full bg-[var(--kb-strawberry)]"
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-extrabold text-[var(--kb-ink-soft)]">
                    QR 24h
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
