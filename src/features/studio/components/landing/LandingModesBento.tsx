"use client";

import Link from "next/link";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { KittyMascot, type MascotExpression } from "@/components/ui/KittyMascot";

interface LandingModesBentoProps {
  onPickCategory: (slug: string) => void;
}

interface ModeCard {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  bgVar: string;
  edgeVar: string;
  pillTintVar: string;
  mascot: MascotExpression;
  href?: string;
  categorySlug?: string;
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
    href: "/studio",
  },
  {
    id: "grid-2x2",
    title: "Khung lưới 2×2 & 2×3",
    description:
      "Thoải mái tạo dáng cặp đôi hoặc nhóm bạn, tùy chọn màu viền giấy pastel theo đúng gu của bạn.",
    ctaLabel: "Mở buồng chụp",
    bgVar: "var(--kb-bento-butter)",
    edgeVar: "var(--kb-butter-deep)",
    pillTintVar: "var(--kb-bento-butter)",
    mascot: "happy",
    href: "/studio",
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
    categorySlug: "idol",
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
    href: "/studio",
  },
];

export function LandingModesBento({ onPickCategory }: LandingModesBentoProps) {
  const handleSelectCategory = (slug: string) => {
    onPickCategory(slug);
    const el = document.getElementById("kho-khung");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-8 sm:px-6">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-3">
          <svg aria-hidden="true" width="28" height="24" viewBox="0 0 28 24" fill="none">
            <path d="M24 20C16 18 11 12 9 4M15 20C9 19 5 15 3 10" stroke="var(--kb-strawberry)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-5xl">
            Vào chụp luôn.
          </h2>
          <svg aria-hidden="true" width="28" height="24" viewBox="0 0 28 24" fill="none" className="-scale-x-100">
            <path d="M24 20C16 18 11 12 9 4M15 20C9 19 5 15 3 10" stroke="var(--kb-strawberry)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)] sm:text-base">
          Mở lên là tạo dáng ngay, không cần đăng ký hay cài ứng dụng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {MODE_CARDS.map((card) => {
          const content = (
            <article
              style={{
                backgroundColor: card.bgVar,
                ["--kb-bento-edge" as string]: card.edgeVar,
              }}
              className="kb-bento-card kb-bento-glaze group relative flex min-h-[232px] flex-col justify-between overflow-hidden p-6 text-left sm:p-7"
            >
              <div className="relative z-10 max-w-[70%]">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)] sm:text-[28px]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed font-bold text-[var(--kb-ink-deep)]/80">
                  {card.description}
                </p>
              </div>

              <div className="relative z-10 mt-6">
                <span className="inline-flex min-h-11 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-4 text-xs font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform group-hover:translate-x-0.5 sm:text-sm">
                  <span>{card.ctaLabel}</span>
                  <span
                    style={{ backgroundColor: card.pillTintVar }}
                    className="flex size-7 items-center justify-center rounded-full text-[var(--kb-ink-deep)]"
                  >
                    <ArrowRightPillIcon className="size-3.5" />
                  </span>
                </span>
              </div>

              <div className="pointer-events-none absolute -right-2 -bottom-6 transition-transform duration-300 group-hover:-translate-y-3">
                <KittyMascot expression={card.mascot} size={162} animate={false} />
              </div>
            </article>
          );

          if (card.categorySlug) {
            return (
              <button
                key={card.id}
                type="button"
                aria-label={`${card.title} — ${card.ctaLabel}`}
                onClick={() => handleSelectCategory(card.categorySlug!)}
                className="w-full cursor-pointer text-left"
              >
                {content}
              </button>
            );
          }

          return (
            <Link key={card.id} href={card.href ?? "/studio"} className="block">
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
