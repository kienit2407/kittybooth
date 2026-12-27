"use client";

import { StudioEntryLink } from "../StudioEntryLink";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyMascot, type MascotExpression } from "@/components/ui/KittyMascot";

interface ModeCard {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly bgVar: string;
  readonly edgeVar: string;
  readonly pillTintVar: string;
  readonly mascot: MascotExpression;
  readonly href: string;
}

const MODE_CARDS: readonly ModeCard[] = [
  {
    id: "strip-1x4",
    title: "Dải dọc 1×4 cổ điển",
    description:
      "Đếm ngược chụp liên tiếp 4 tấm rảnh tay, tự ghép thành dải dọc chuẩn tiệm photobooth Hàn Quốc.",
    ctaLabel: "Chụp dải 1×4",
    bgVar: "var(--kb-bento-peach)",
    edgeVar: "var(--kb-peach-deep)",
    pillTintVar: "var(--kb-bento-peach)",
    mascot: "countdown",
    href: "/studio?layout=1x4",
  },
  {
    id: "grid-2x2",
    title: "Khung lưới 2×2 & 2×3",
    description:
      "Thoải mái tạo dáng cặp đôi hoặc nhóm bạn, tùy chọn màu viền giấy pastel theo đúng gu của bạn.",
    ctaLabel: "Chụp lưới 2×2",
    bgVar: "var(--kb-bento-butter)",
    edgeVar: "var(--kb-butter-deep)",
    pillTintVar: "var(--kb-bento-butter)",
    mascot: "happy",
    href: "/studio?layout=2x2",
  },
  {
    id: "idol-frame",
    title: "Chụp chung cùng Idol",
    description:
      "Bật lớp khung mờ ngay trên gương camera để căn góc và tạo dáng khớp từng milimet với thần tượng.",
    ctaLabel: "Chọn khung Idol",
    bgVar: "var(--kb-bento-mint)",
    edgeVar: "var(--kb-mint-deep)",
    pillTintVar: "var(--kb-bento-mint)",
    mascot: "idol",
    href: "/studio?mode=idol",
  },
  {
    id: "mix-mode",
    title: "Ghép ảnh Mix Mode",
    description:
      "Vừa chụp mới bằng camera vừa tải ảnh có sẵn trong máy vào từng ô trên cùng một dải ảnh.",
    ctaLabel: "Thử ghép ảnh",
    bgVar: "var(--kb-bento-lavender)",
    edgeVar: "var(--kb-lavender-deep)",
    pillTintVar: "var(--kb-bento-lavender)",
    mascot: "print",
    href: "/studio?mode=mix",
  },
];

export function LandingModesBento() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-8 sm:px-6">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-3">
          <svg
            aria-hidden="true"
            width="28"
            height="24"
            viewBox="0 0 28 24"
            fill="none"
            className="kb-whisker-sway"
          >
            <path
              d="M24 20C16 18 11 12 9 4M15 20C9 19 5 15 3 10"
              stroke="var(--kb-strawberry)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-5xl">
            Vào chụp luôn.
          </h2>
          <span className="inline-flex -scale-x-100">
            <svg
              aria-hidden="true"
              width="28"
              height="24"
              viewBox="0 0 28 24"
              fill="none"
              className="kb-whisker-sway"
            >
              <path
                d="M24 20C16 18 11 12 9 4M15 20C9 19 5 15 3 10"
                stroke="var(--kb-strawberry)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)] sm:text-base">
          Mở lên là tạo dáng ngay, không cần đăng ký hay cài ứng dụng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {MODE_CARDS.map((card, idx) => (
          <StudioEntryLink key={card.id} href={card.href} className="block">
            <article
              style={{
                backgroundColor: card.bgVar,
                ["--kb-bento-edge" as string]: card.edgeVar,
              }}
              className="kb-bento-card kb-bento-glaze group relative flex min-h-[214px] flex-col justify-between overflow-hidden p-5 text-left sm:min-h-[236px] sm:p-7"
            >
              <DriftingCloudLayer
                variant="card"
                speed={30 + idx * 5}
                delay={-(idx * 7)}
                reverse={idx % 2 === 1}
                opacityClassName="opacity-45"
                blurClassName="blur-[4px]"
                sparkles
              />

              <div className="relative z-10 max-w-[63%] pr-2 sm:max-w-[66%] sm:pr-0">
                <h3 className="font-[family-name:var(--font-display)] text-[22px] leading-tight font-extrabold text-[var(--kb-ink-deep)] sm:text-[28px]">
                  {card.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed font-bold text-[var(--kb-ink-deep)]/82 sm:text-sm">
                  {card.description}
                </p>
              </div>

              <div className="relative z-10 mt-5 sm:mt-6">
                <span className="inline-flex min-h-11 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-4 text-xs font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform group-hover:translate-x-0.5 sm:text-sm">
                  <span>{card.ctaLabel}</span>
                  <span
                    style={{ backgroundColor: card.pillTintVar }}
                    className="flex size-7 items-center justify-center rounded-full text-[var(--kb-ink-deep)] transition-transform group-hover:translate-x-0.5"
                  >
                    <ArrowRightPillIcon className="size-3.5" />
                  </span>
                </span>
              </div>

              <div className="pointer-events-none absolute -right-2 -bottom-3 z-10 transition-transform duration-300 group-hover:-translate-y-3 sm:-bottom-6">
                <KittyMascot
                  expression={card.mascot}
                  size={156}
                  animate
                  className="h-[116px] w-[116px] sm:h-[156px] sm:w-[156px]"
                />
              </div>
            </article>
          </StudioEntryLink>
        ))}
      </div>
    </section>
  );
}
