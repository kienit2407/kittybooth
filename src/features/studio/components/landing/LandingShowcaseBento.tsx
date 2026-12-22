"use client";

import Link from "next/link";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { PawTrailDecorIcon } from "@/components/icons/PawTrailDecorIcon";

export function LandingShowcaseBento() {
  return (
    <section
      id="tinh-nang"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="flex items-center justify-center gap-3 text-center">
        <PawTrailDecorIcon className="h-6 w-6 -rotate-12 text-[var(--kb-butter-deep)]" />
        <h2 className="text-3xl font-black tracking-tight text-[var(--kb-ink-deep)] sm:text-5xl">
          KittyBooth có gì.
        </h2>
        <PawTrailDecorIcon className="h-6 w-6 rotate-12 text-[var(--kb-butter-deep)]" />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {/* Card 1: 14 Korean Filters */}
        <article
          style={{
            backgroundColor: "var(--kb-strawberry-deep)",
            ["--kb-bento-edge" as string]: "var(--kb-danger-edge)",
            backgroundImage:
              "radial-gradient(120% 90% at 0% 0%, rgba(255,229,233,0.22), transparent 60%)",
          }}
          className="kb-bento-card grid items-center gap-5 p-6 text-[var(--kb-strawberry-fg)] sm:grid-cols-12"
        >
          <div className="flex h-full flex-col justify-between sm:col-span-5">
            <div>
              <h3 className="text-2xl font-black text-[var(--kb-strawberry-fg)]">
                14 Filter Hàn Quốc
              </h3>
              <p className="mt-2 text-sm font-bold text-[var(--kb-strawberry-fg)]/85">
                Pastel Peach, Milk Tea, Fuji Film... kéo mượt cường độ 0–100%.
              </p>
            </div>
            <Link
              href="/studio"
              className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] py-1.5 pr-2 pl-4 text-xs font-black text-[var(--kb-strawberry-deep)]"
            >
              <span>Thử ngay</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kb-strawberry-deep)] text-[var(--kb-surface-card)]">
                <ArrowRightPillIcon className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          {/* Tilted White Product-UI Mockup */}
          <div className="rotate-1 rounded-[var(--kb-radius-tile)] bg-[var(--kb-surface-card)] p-3.5 text-[var(--kb-ink-deep)] shadow-[0_16px_30px_-14px_rgba(35,25,22,0.45)] sm:col-span-7">
            <div className="flex items-center justify-between text-xs font-black">
              <span>Pastel Peach</span>
              <span className="kb-tabular text-[var(--kb-strawberry)]">85%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--kb-paper-grid)]">
              <div className="h-full w-[85%] rounded-full bg-[var(--kb-strawberry)]" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[10px] font-black">
              <div className="rounded-[var(--kb-radius-sm)] bg-[var(--kb-strawberry-soft)] py-2 text-[var(--kb-strawberry-deep)]">
                Peach
              </div>
              <div className="rounded-[var(--kb-radius-sm)] bg-[var(--kb-butter-soft)] py-2 text-[var(--kb-ink)]">
                Milk Tea
              </div>
              <div className="rounded-[var(--kb-radius-sm)] bg-[var(--kb-mint-soft)] py-2 text-[var(--kb-mint-deep)]">
                Fuji Film
              </div>
            </div>
          </div>
        </article>

        {/* Card 2: Mix Mode & Shoot Extra */}
        <article
          style={{
            backgroundColor: "var(--kb-lavender)",
            ["--kb-bento-edge" as string]: "var(--kb-lavender-deep)",
            backgroundImage:
              "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.24), transparent 60%)",
          }}
          className="kb-bento-card grid items-center gap-5 p-6 text-[var(--kb-strawberry-fg)] sm:grid-cols-12"
        >
          <div className="flex h-full flex-col justify-between sm:col-span-5">
            <div>
              <h3 className="text-2xl font-black text-[var(--kb-strawberry-fg)]">
                Mix Mode linh hoạt
              </h3>
              <p className="mt-2 text-sm font-bold text-[var(--kb-strawberry-fg)]/85">
                Ghép chung ảnh vừa chụp và ảnh sẵn từ thư viện trên cùng 1 dải.
              </p>
            </div>
            <Link
              href="/studio"
              className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] py-1.5 pr-2 pl-4 text-xs font-black text-[var(--kb-lavender-deep)]"
            >
              <span>Mở buồng chụp</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kb-lavender)] text-[var(--kb-surface-card)]">
                <ArrowRightPillIcon className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="-rotate-1 rounded-[var(--kb-radius-tile)] bg-[var(--kb-surface-card)] p-3.5 text-[var(--kb-ink-deep)] shadow-[0_16px_30px_-14px_rgba(35,25,22,0.45)] sm:col-span-7">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span>Dải 1×4 • Chụp dư 6 tấm</span>
              <span className="kb-tabular rounded-full bg-[var(--kb-lavender-soft)] px-2 py-0.5 text-[var(--kb-lavender-deep)]">
                4/4
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
              {["Cam", "Cam", "Tải", "Cam"].map((tag, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center justify-between rounded-[var(--kb-radius-sm)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1.5"
                >
                  <span className="kb-tabular text-[10px] font-black text-[var(--kb-ink-soft)]">
                    #{idx + 1}
                  </span>
                  <span className="mt-2 rounded bg-[var(--kb-butter-soft)] px-1.5 py-0.5 text-[9px] font-black text-[var(--kb-ink-deep)]">
                    {tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Card 3: Vietnamese Fonts & Stickers */}
        <article
          style={{
            backgroundColor: "var(--kb-mint)",
            ["--kb-bento-edge" as string]: "var(--kb-mint-deep)",
            backgroundImage:
              "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.22), transparent 60%)",
          }}
          className="kb-bento-card grid items-center gap-5 p-6 text-[var(--kb-strawberry-fg)] sm:grid-cols-12"
        >
          <div className="flex h-full flex-col justify-between sm:col-span-5">
            <div>
              <h3 className="text-2xl font-black text-[var(--kb-strawberry-fg)]">
                Chữ Việt & Sticker
              </h3>
              <p className="mt-2 text-sm font-bold text-[var(--kb-strawberry-fg)]/85">
                8 font tròn dấu tiếng Việt, kéo thả xoay sticker có căn lề thông minh.
              </p>
            </div>
            <Link
              href="/studio"
              className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] py-1.5 pr-2 pl-4 text-xs font-black text-[var(--kb-mint-deep)]"
            >
              <span>Trang trí thử</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kb-mint)] text-[var(--kb-surface-card)]">
                <ArrowRightPillIcon className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="rotate-1 rounded-[var(--kb-radius-tile)] bg-[var(--kb-surface-card)] p-3.5 text-[var(--kb-ink-deep)] shadow-[0_16px_30px_-14px_rgba(35,25,22,0.45)] sm:col-span-7">
            <div className="relative flex flex-col items-center gap-2 rounded-[var(--kb-radius-control)] border border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-paper)] p-3">
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-3 py-1 text-xs font-black text-[var(--kb-ink-deep)] shadow-sm">
                Kỷ niệm Sài Gòn ♡
              </span>
              <span className="kb-tabular text-[10px] font-black tracking-widest text-[var(--kb-peach-deep)]">
                22.12.2026
              </span>
            </div>
            <p className="mt-2 text-center text-[10px] font-extrabold text-[var(--kb-ink-soft)]">
              Snap Guide tự căn giữa • Kéo vào thùng rác để xóa
            </p>
          </div>
        </article>

        {/* Card 4: Print Reveal, HD, Story 9:16 & QR 24h */}
        <article
          style={{
            backgroundColor: "var(--kb-sky)",
            ["--kb-bento-edge" as string]: "var(--kb-sky-deep)",
            backgroundImage:
              "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.24), transparent 60%)",
          }}
          className="kb-bento-card grid items-center gap-5 p-6 text-[var(--kb-strawberry-fg)] sm:grid-cols-12"
        >
          <div className="flex h-full flex-col justify-between sm:col-span-5">
            <div>
              <h3 className="text-2xl font-black text-[var(--kb-strawberry-fg)]">
                In HD, Story & QR
              </h3>
              <p className="mt-2 text-sm font-bold text-[var(--kb-strawberry-fg)]/85">
                Hiệu ứng trượt ảnh khỏi khe in, xuất Story 9:16 và mã QR tải 24h.
              </p>
            </div>
            <Link
              href="/gallery"
              className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] py-1.5 pr-2 pl-4 text-xs font-black text-[var(--kb-sky-deep)]"
            >
              <span>Xem Ảnh đã chụp</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kb-sky)] text-[var(--kb-surface-card)]">
                <ArrowRightPillIcon className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="-rotate-1 rounded-[var(--kb-radius-tile)] bg-[var(--kb-surface-card)] p-3.5 text-[var(--kb-ink-deep)] shadow-[0_16px_30px_-14px_rgba(35,25,22,0.45)] sm:col-span-7">
            <div className="flex items-center justify-between rounded-[var(--kb-radius-sm)] bg-[var(--kb-ink-deep)] px-3 py-1.5 text-[10px] font-black text-[var(--kb-surface-card)]">
              <span>KITTYBOOTH PRINTER</span>
              <span className="text-[var(--kb-mint)]">HD 2×</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-black">
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry-soft)] px-2.5 py-1 text-[var(--kb-strawberry-deep)]">
                PNG 3200px
              </span>
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2.5 py-1 text-[var(--kb-ink-deep)]">
                Story 9:16
              </span>
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-mint-soft)] px-2.5 py-1 text-[var(--kb-mint-deep)]">
                QR 24h
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
