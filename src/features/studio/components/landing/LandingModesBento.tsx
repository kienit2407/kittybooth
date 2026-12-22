"use client";

import Link from "next/link";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { PawTrailDecorIcon } from "@/components/icons/PawTrailDecorIcon";
import { KittyMascot, type MascotExpression } from "@/components/ui/KittyMascot";

interface LandingModesBentoProps {
  onPickCategorySlug: (slug: string) => void;
}

interface ModeCardItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly ctaLabel: string;
  readonly bgColor: string;
  readonly edgeColor: string;
  readonly pillTextColor: string;
  readonly mascot: MascotExpression;
  readonly href?: string;
  readonly categorySlug?: string;
}

const MODE_CARDS: readonly ModeCardItem[] = [
  {
    id: "idol",
    title: "Chụp Cùng Idol",
    subtitle: "Khung mờ Ghost Overlay căn dáng chuẩn từng milimet",
    ctaLabel: "Chọn khung Idol",
    bgColor: "var(--kb-strawberry)",
    edgeColor: "var(--kb-strawberry-deep)",
    pillTextColor: "var(--kb-strawberry-deep)",
    mascot: "happy",
    categorySlug: "chup-cung-idol",
  },
  {
    id: "basic",
    title: "Khung Basic & Pastel",
    subtitle: "Đổi màu nền & họa tiết chấm bi, kẻ caro, trái tim tức thì",
    ctaLabel: "Xem khung Basic",
    bgColor: "var(--kb-mint)",
    edgeColor: "var(--kb-mint-deep)",
    pillTextColor: "var(--kb-mint-deep)",
    mascot: "peek",
    categorySlug: "basic",
  },
  {
    id: "studio",
    title: "Chụp Tự Do & Mix Mode",
    subtitle: "Chụp dư 6–8 tấm chọn lọc hoặc trộn ảnh sẵn từ máy",
    ctaLabel: "Mở buồng chụp",
    bgColor: "var(--kb-sky)",
    edgeColor: "var(--kb-sky-deep)",
    pillTextColor: "var(--kb-sky-deep)",
    mascot: "camera",
    href: "/studio",
  },
  {
    id: "gallery",
    title: "Ảnh Đã Chụp",
    subtitle: "Lưu riêng tư 100% trên trình duyệt, xem & tải lại bất cứ lúc nào",
    ctaLabel: "Mở album máy",
    bgColor: "var(--kb-lavender)",
    edgeColor: "var(--kb-lavender-deep)",
    pillTextColor: "var(--kb-lavender-deep)",
    mascot: "sleepy",
    href: "/gallery",
  },
];

export function LandingModesBento({ onPickCategorySlug }: LandingModesBentoProps) {
  const handleSelectCategory = (slug: string) => {
    onPickCategorySlug(slug);
    const el = document.getElementById("kho-khung");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="che-do"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="flex items-center justify-center gap-3 text-center">
        <PawTrailDecorIcon className="h-6 w-6 -rotate-12 text-[var(--kb-strawberry)]" />
        <h2 className="text-3xl font-black tracking-tight text-[var(--kb-ink-deep)] sm:text-5xl">
          Vào chụp luôn.
        </h2>
        <PawTrailDecorIcon className="h-6 w-6 rotate-12 text-[var(--kb-strawberry)]" />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {MODE_CARDS.map((card) => {
          const cardContent = (
            <div
              style={{
                backgroundColor: card.bgColor,
                ["--kb-bento-edge" as string]: card.edgeColor,
                backgroundImage:
                  "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.28), transparent 60%)",
              }}
              className="kb-bento-card group relative flex min-h-[212px] flex-col justify-between overflow-hidden p-6 text-[var(--kb-strawberry-fg)]"
            >
              <div className="relative z-10 max-w-[68%]">
                <h3 className="text-2xl leading-tight font-black text-[var(--kb-strawberry-fg)]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm font-bold text-[var(--kb-strawberry-fg)]/90">
                  {card.subtitle}
                </p>
              </div>

              <div className="relative z-10 mt-6">
                <span
                  style={{ color: card.pillTextColor }}
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] py-1.5 pr-2 pl-4 text-sm font-black shadow-sm transition-transform group-hover:translate-x-0.5"
                >
                  <span>{card.ctaLabel}</span>
                  <span
                    style={{ backgroundColor: card.bgColor }}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--kb-strawberry-fg)]"
                  >
                    <ArrowRightPillIcon className="h-3.5 w-3.5" />
                  </span>
                </span>
              </div>

              {/* Corner-peeking interactive mascot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -bottom-6 opacity-95 transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105"
              >
                <KittyMascot expression={card.mascot} size={162} animate={false} />
              </div>
            </div>
          );

          if (card.href) {
            return (
              <Link key={card.id} href={card.href} className="block">
                {cardContent}
              </Link>
            );
          }

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSelectCategory(card.categorySlug ?? "all")}
              className="block w-full cursor-pointer text-left"
            >
              {cardContent}
            </button>
          );
        })}
      </div>
    </section>
  );
}
