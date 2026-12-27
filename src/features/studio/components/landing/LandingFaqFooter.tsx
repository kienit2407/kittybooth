"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { StudioEntryLink } from "../StudioEntryLink";
import { useState } from "react";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { FaqPlusIcon } from "@/components/icons/FaqPlusIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { InteractiveKittyMascot } from "@/components/ui/InteractiveKittyMascot";
import { VersionFooterBadge } from "@/features/updates/components/VersionFooterBadge";
import { ContributeFrameDialog } from "../community/ContributeFrameDialog";
import { FloatingFeedbackPill } from "../community/FloatingFeedbackPill";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Ảnh chụp trên KittyBooth có bị lưu lên máy chủ không?",
    a: "Không. Toàn bộ quá trình chụp, ghép khung và làm đẹp chạy trực tiếp trên trình duyệt của bạn. Ảnh in được lưu cục bộ trong mục Ảnh của bạn (IndexedDB) ngay trên thiết bị. Chỉ khi bạn chủ động bấm tạo mã QR chuyển sang điện thoại, ảnh mới được lưu tạm trong kho riêng tư. Liên kết hết hạn sau 24 giờ và ảnh được tự động dọn khỏi kho.",
  },
  {
    q: "Chụp không đủ sáng hoặc dùng máy tính bàn thì sao?",
    a: "Bạn có thể bật Đèn bù sáng (Fill Light) ngay trong buồng chụp để màn hình phát sáng dịu khi chụp, hoặc dùng chế độ Mix Mode để tải ảnh có sẵn từ máy lên ghép vào khung mà không cần bật webcam.",
  },
  {
    q: "Khung ảnh có bị mờ khi tải về đăng Story hay in ra không?",
    a: "KittyBooth xuất ảnh HD sắc nét lên tới 2× (tối đa 3200px) ở định dạng PNG gốc, hỗ trợ thêm khổ Story 9:16 (1080×1920) sẵn nền pastel để bạn đăng ngay không cần cắt xén.",
  },
  {
    q: "KittyBooth có miễn phí và cần đăng nhập không?",
    a: "Hoàn toàn miễn phí và không cần tạo tài khoản. Bạn mở trang là chụp và tải ảnh về ngay.",
  },
] as const;

export function LandingFaqFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [contributeOpen, setContributeOpen] = useState(false);

  return (
    <>
      {/* FAQ Section */}
      <section className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-6">
        <h2 className="text-center font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-5xl">
          Câu hỏi thường gặp.
        </h2>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/75 transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-3.5 text-left"
                >
                  <span className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-ink-deep)] sm:text-lg">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] transition-transform duration-200",
                      isOpen &&
                        "rotate-45 border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]",
                    )}
                  >
                    <FaqPlusIcon className="size-4" />
                  </span>
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-220 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 text-sm leading-relaxed font-semibold text-[var(--kb-ink-soft)]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Playful 3-Cat Party + Sky Cloud Horizon Final CTA + Giant Wordmark Footer */}
      <footer
        className="relative overflow-hidden pt-20 pb-24 sm:pb-12"
        style={{
          background:
            "linear-gradient(180deg, var(--kb-paper) 0%, var(--kb-sky-hero-mid) 45%, var(--kb-sky-hero-top) 100%)",
        }}
      >
        <DriftingCloudLayer
          variant="sky"
          speed={46}
          delay={-12}
          opacityClassName="opacity-70"
          blurClassName="blur-[4px]"
          sparkles
        />
        <DriftingCloudLayer
          variant="sky"
          speed={64}
          delay={-30}
          reverse
          opacityClassName="opacity-40"
          blurClassName="blur-[6px]"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-6">
          {/* 3-Cat Bobbing Party — hover/pet any cat for nhõng nhẽo purr + Nyan speech bubble */}
          <div className="relative flex items-end justify-center gap-2 sm:gap-5">
            <div
              style={{ "--float-dur": "4.2s", "--float-delay": "0s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <InteractiveKittyMascot
                expression="happy"
                size={102}
                className="sm:h-[124px] sm:w-[124px]"
                thoughts={["Vui quáaa~ ♡", "Chụp với tui điii~", "Cười lên nàooo!"]}
                bubbleOffsetClassName="-top-11"
              />
            </div>
            <div
              style={{ "--float-dur": "4.6s", "--float-delay": "-1.3s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <InteractiveKittyMascot
                expression="idol"
                size={126}
                className="sm:h-[154px] sm:w-[154px]"
                thoughts={["Chụp photobooth đuyy~~~", "Tạo dáng idol nè~", "Sướng quá đi mất~"]}
                bubbleOffsetClassName="-top-12"
              />
            </div>
            <div
              style={{ "--float-dur": "4.4s", "--float-delay": "-2.5s" } as CSSProperties}
              className="kb-float-gentle"
            >
              <InteractiveKittyMascot
                expression="print"
                size={102}
                className="sm:h-[124px] sm:w-[124px]"
                thoughts={["In ảnh nét căng luôn~", "Xoa đầu nữa đi màa~", "Xinh xỉu á trời ♡"]}
                bubbleOffsetClassName="-top-11"
              />
            </div>
          </div>

          <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-5xl">
            Sẵn sàng cho dải ảnh đầu tiên?
          </h2>
          <p className="mt-2 max-w-md text-sm font-semibold text-[var(--kb-ink)] sm:text-base">
            Chọn khung yêu thích, rủ bạn tạo dáng và nhận ảnh nét căng ngay trong 1 phút.
          </p>
          <StudioEntryLink
            href="/studio"
            className="group mt-6 inline-flex min-h-14 items-center gap-3 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-3 pl-7 font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
          >
            <span>Vào buồng chụp ngay</span>
            <span className="flex size-9 items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-surface-card)] transition-transform group-hover:translate-x-0.5">
              <ArrowRightPillIcon className="size-4" />
            </span>
          </StudioEntryLink>
        </div>

        {/* Giant Two-Tone Wordmark with Glowing Golden 4-Point Star replacing the dot on 'i' */}
        <div className="relative z-10 mx-auto mt-14 max-w-6xl px-4 text-center select-none">
          <p
            aria-label="KittyBooth"
            className="inline-flex items-baseline justify-center font-[family-name:var(--font-display)] text-[clamp(3.2rem,14.5vw,10.5rem)] leading-[0.86] font-extrabold tracking-tight"
          >
            <span className="text-[var(--kb-ink-deep)]">k</span>
            <span className="relative inline-block text-[var(--kb-ink-deep)]">
              ı
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="kb-sparkle-twinkle absolute -top-[0.06em] left-1/2 h-[0.28em] w-[0.28em] -translate-x-1/2"
              >
                <path
                  d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
                  fill="var(--kb-butter)"
                />
              </svg>
            </span>
            <span className="text-[var(--kb-ink-deep)]">tty</span>
            <span className="text-[var(--kb-strawberry)]">booth</span>
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--kb-ink-deep)]/12 pt-5 text-xs font-bold text-[var(--kb-ink)]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span>
                © {new Date().getFullYear()} KittyBooth — Photobooth pastel chạy trực tiếp trên trình duyệt.
              </span>
              <VersionFooterBadge />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <StudioEntryLink href="/studio" className="hover:text-[var(--kb-strawberry)]">
                Buồng chụp
              </StudioEntryLink>
              <Link href="/gallery" className="hover:text-[var(--kb-strawberry)]">
                Ảnh của bạn
              </Link>
              <button
                type="button"
                onClick={() => setContributeOpen(true)}
                className="cursor-pointer hover:text-[var(--kb-strawberry)]"
              >
                Đóng góp khung
              </button>
              <a
                href="mailto:trungkien24072005@gmail.com?subject=%5BKittyBooth%5D%20G%C3%B3p%20%C3%BD%20ch%E1%BB%A9c%20n%C4%83ng"
                className="hover:text-[var(--kb-strawberry)]"
              >
                Góp ý kiến
              </a>
            </div>
          </div>
        </div>
      </footer>

      <ContributeFrameDialog
        open={contributeOpen}
        onOpenChange={setContributeOpen}
      />
      <FloatingFeedbackPill />
    </>
  );
}
