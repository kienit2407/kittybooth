"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { FaqPlusIcon } from "@/components/icons/FaqPlusIcon";
import { PawTrailDecorIcon } from "@/components/icons/PawTrailDecorIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "KittyBooth có miễn phí và cần đăng ký tài khoản không?",
    a: "Hoàn toàn miễn phí và không cần đăng nhập. Bạn chỉ cần mở trình duyệt, chọn khung yêu thích và bấm chụp ngay lập tức.",
  },
  {
    q: "Ảnh chụp của mình có bị lưu lên máy chủ không?",
    a: "Không. Toàn bộ ảnh được ghép trực tiếp trên trình duyệt của bạn và lưu riêng tư trong mục Ảnh đã chụp (IndexedDB). Chỉ khi bạn chủ động bấm Tạo mã QR 24h thì 1 bản tạm mới được tải lên và tự động xóa sạch sau 24 giờ.",
  },
  {
    q: "Có thể ghép ảnh sẵn trong điện thoại hoặc máy tính không?",
    a: "Có! Với Mix Mode, bạn có thể vừa chụp trực tiếp bằng camera vừa bấm nút + tải ảnh sẵn từ máy vào từng ô bất kỳ trong cùng 1 dải photobooth.",
  },
  {
    q: "Cách chụp cùng Idol cho khớp dáng như ngoài tiệm?",
    a: "Hãy chọn bất kỳ khung nào trong mục Frame Chụp Cùng Idol. Buồng chụp sẽ tự bật lớp khung mờ Ghost Overlay ngay trên camera để bạn căn dáng cực chuẩn.",
  },
  {
    q: "Chụp trên máy tính làm sao lấy ảnh nhanh sang điện thoại?",
    a: "Sau khi bấm In ảnh HD, chỉ cần bấm nút Tải bằng mã QR (24h) rồi dùng camera điện thoại quét mã — ảnh HD độ phân giải gốc sẽ mở ngay để lưu về máy.",
  },
] as const;

export function LandingFaqFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* Section 5: Warm Butter FAQ Accordion */}
      <section
        id="hoi-dap"
        className="mx-auto w-full max-w-3xl scroll-mt-24 px-4 py-14 sm:px-6 lg:py-20"
      >
        <div className="flex items-center justify-center gap-3 text-center">
          <PawTrailDecorIcon className="h-6 w-6 -rotate-12 text-[var(--kb-lavender)]" />
          <h2 className="text-3xl font-black tracking-tight text-[var(--kb-ink-deep)] sm:text-5xl">
            Câu hỏi thường gặp.
          </h2>
          <PawTrailDecorIcon className="h-6 w-6 rotate-12 text-[var(--kb-lavender)]" />
        </div>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-[22px] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)] shadow-[0_4px_0_var(--kb-ink-line-strong)] transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-black text-[var(--kb-ink-deep)] sm:text-base">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-sm transition-transform duration-200",
                      isOpen && "rotate-45",
                    )}
                  >
                    <FaqPlusIcon className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-relaxed font-bold text-[var(--kb-ink-soft)]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 6: Final Conversion CTA */}
      <section className="w-full bg-gradient-to-b from-[var(--kb-paper)] via-[var(--kb-peach-soft)]/50 to-[var(--kb-butter-soft)]/80 pt-14 pb-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center sm:px-6">
          <KittyMascot expression="happy" size={116} />
          <h2 className="mt-4 text-3xl leading-tight font-black text-[var(--kb-ink-deep)] sm:text-5xl">
            Tạo bộ ảnh photobooth
            <span className="block text-[var(--kb-strawberry)]">
              đầu tiên trong 60 giây.
            </span>
          </h2>
          <p className="mt-3 max-w-md text-sm font-bold text-[var(--kb-ink-soft)] sm:text-base">
            Không cài app, không cần tài khoản — lưu ảnh HD 2× & Story 9:16 ngay trên trình duyệt.
          </p>
          <Link
            href="/studio"
            className="group mt-7 inline-flex min-h-14 items-center gap-3 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-3 pl-6 text-base font-black text-[var(--kb-surface-card)] shadow-[0_4px_0_rgba(35,25,22,0.35)] transition-transform hover:brightness-110 active:translate-y-[2px]"
          >
            <span>Vào chụp miễn phí</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] transition-transform group-hover:translate-x-0.5">
              <ArrowRightPillIcon className="h-4 w-4" />
            </span>
          </Link>
        </div>

        {/* Fullwidth Footer with Giant Two-Tone Wordmark */}
        <footer className="mx-auto mt-16 max-w-6xl border-t border-[var(--kb-ink-line-strong)]/70 px-4 pt-10 pb-6 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-xl leading-snug font-black text-[var(--kb-ink-deep)] sm:text-2xl">
                Chụp vui mỗi ngày,
                <br />
                lưu giữ từng khoảnh khắc xinh.
              </p>
              <p className="mt-2 text-xs font-bold text-[var(--kb-ink-soft)]">
                Photobooth pastel miễn phí • 100% riêng tư trên thiết bị của bạn.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 text-sm font-bold text-[var(--kb-ink-soft)] sm:grid-cols-3 md:col-span-7">
              <div className="space-y-2">
                <p className="text-xs font-black tracking-wider text-[var(--kb-ink-deep)] uppercase">
                  Trải nghiệm
                </p>
                <ul className="space-y-1.5">
                  <li>
                    <Link href="/studio" className="hover:text-[var(--kb-strawberry-deep)]">
                      Buồng chụp Studio
                    </Link>
                  </li>
                  <li>
                    <a href="#kho-khung" className="hover:text-[var(--kb-strawberry-deep)]">
                      Kho khung Idol
                    </a>
                  </li>
                  <li>
                    <Link href="/gallery" className="hover:text-[var(--kb-strawberry-deep)]">
                      Ảnh đã chụp
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-black tracking-wider text-[var(--kb-ink-deep)] uppercase">
                  Tính năng
                </p>
                <ul className="space-y-1.5">
                  <li>
                    <a href="#tinh-nang" className="hover:text-[var(--kb-strawberry-deep)]">
                      14 Filter Hàn Quốc
                    </a>
                  </li>
                  <li>
                    <a href="#tinh-nang" className="hover:text-[var(--kb-strawberry-deep)]">
                      Mix Mode & Chụp dư
                    </a>
                  </li>
                  <li>
                    <a href="#tinh-nang" className="hover:text-[var(--kb-strawberry-deep)]">
                      Xuất Story 9:16 & QR
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-black tracking-wider text-[var(--kb-ink-deep)] uppercase">
                  Hệ thống
                </p>
                <ul className="space-y-1.5">
                  <li>
                    <a href="#hoi-dap" className="hover:text-[var(--kb-strawberry-deep)]">
                      Hỏi đáp & Riêng tư
                    </a>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-[var(--kb-strawberry-deep)]">
                      Quản trị khung ảnh
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Giant Two-Tone Wordmark */}
          <div
            aria-hidden="true"
            className="mt-10 overflow-hidden select-none text-center leading-none font-black tracking-tighter"
            style={{ fontSize: "clamp(3.2rem, 13.5vw, 10.5rem)" }}
          >
            <span className="text-[var(--kb-ink-deep)]">k</span>
            <span className="relative inline-block text-[var(--kb-ink-deep)]">
              i
              <span className="absolute -top-[0.04em] left-1/2 -translate-x-1/2 text-[0.34em] text-[var(--kb-butter-deep)]">
                ✦
              </span>
            </span>
            <span className="text-[var(--kb-ink-deep)]">tty</span>
            <span className="text-[var(--kb-strawberry)]/45">booth</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--kb-ink-line)] pt-4 text-xs font-bold text-[var(--kb-ink-soft)]">
            <p>© 2026 KittyBooth • Dựng riêng cho những buổi chụp photobooth siêu vui</p>
            <p>Miễn phí • Không cần tài khoản • Xuất HD 2×</p>
          </div>
        </footer>
      </section>
    </>
  );
}
