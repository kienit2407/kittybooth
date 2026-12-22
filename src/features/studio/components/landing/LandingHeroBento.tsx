"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { PrivacyShieldIcon } from "@/components/icons/PrivacyShieldIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import {
  KittyMascot,
  type MascotExpression,
} from "@/components/ui/KittyMascot";
import { useGalleryCount } from "../../hooks/useGalleryCount";

const EXPRESSIONS: readonly MascotExpression[] = [
  "camera",
  "happy",
  "peek",
  "sleepy",
];

interface LandingHeroBentoProps {
  totalFramesCount: number | null;
}

export function LandingHeroBento({ totalFramesCount }: LandingHeroBentoProps) {
  const [exprIndex, setExprIndex] = useState(0);
  const galleryCount = useGalleryCount();
  const currentExpression = EXPRESSIONS[exprIndex] ?? "camera";

  const cycleExpression = () => {
    setExprIndex((idx) => (idx + 1) % EXPRESSIONS.length);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-btn-neutral)]">
            <StudioCameraNavIcon
              className="h-6 w-6"
              style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
            />
          </div>
          <div>
            <p className="text-lg leading-none font-black tracking-tight text-[var(--kb-ink-deep)]">
              KittyBooth
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
              Photobooth Pastel Online
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/gallery"
            className="group inline-flex min-h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px] sm:text-sm"
          >
            <GalleryAlbumNavIcon
              className="h-4 w-4 sm:h-5 sm:w-5"
              style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
            />
            <span>Ảnh đã chụp</span>
            {galleryCount !== null && galleryCount > 0 && (
              <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-1.5 py-0.5 text-[10px] font-black text-[var(--kb-strawberry-fg)]">
                {galleryCount}
              </span>
            )}
          </Link>

          <Link
            href="/admin"
            aria-label="Trang quản trị KittyBooth"
            className="group inline-flex min-h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-soft)] transition-colors hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)]"
          >
            <AdminShieldNavIcon
              className="h-4 w-4"
              style={{ ["--ni-main" as string]: "var(--kb-lavender)" }}
            />
            <span className="hidden sm:inline">Quản trị</span>
          </Link>
        </nav>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-12 md:gap-5">
        {/* Main Hero Butter Bento */}
        <div
          style={{ ["--kb-bento-edge" as string]: "var(--kb-butter-deep)" }}
          className="kb-bento-card flex flex-col justify-between bg-[var(--kb-butter)] p-5 text-[var(--kb-ink-deep)] sm:p-6 md:col-span-7"
        >
          <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <span className="inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/90 px-3 py-1 text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Miễn phí • Không cần tài khoản
              </span>
              <h1 className="mt-3 text-2xl leading-tight font-black text-[var(--kb-ink-deep)] sm:text-4xl">
                Chụp photobooth siêu xinh ngay trên trình duyệt
              </h1>
              <p className="mt-2 text-sm font-bold text-[var(--kb-ink)]/85 sm:text-[15px]">
                Hàng trăm khung ảnh Idol trong suốt, filter Hàn Quốc 60fps, chữ tiếng Việt, sticker dễ thương và in ảnh HD chỉ trong 1 phút.
              </p>
            </div>

            <button
              type="button"
              onClick={cycleExpression}
              aria-label="Chạm vào mèo KittyBooth để đổi biểu cảm"
              className="shrink-0 cursor-pointer self-center rounded-full p-1 transition-transform hover:scale-105 active:scale-95 sm:self-auto"
            >
              <KittyMascot expression={currentExpression} size={114} />
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Link
              href="/studio"
              className="group inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[var(--kb-radius-tile)] bg-[var(--kb-strawberry)] px-6 text-base font-extrabold tracking-tight text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-[transform,box-shadow,filter] duration-[var(--kb-dur-fast)] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)] sm:w-auto"
            >
              <StudioCameraNavIcon
                className="h-5 w-5"
                style={{
                  ["--ni-main" as string]: "var(--kb-surface-card)",
                  ["--ni-cut" as string]: "var(--kb-strawberry)",
                }}
              />
              <span>Vào chụp ngay</span>
            </Link>

            <Link
              href="/gallery"
              className="group inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px] sm:w-auto"
            >
              <GalleryAlbumNavIcon
                className="h-5 w-5"
                style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
              />
              <span>Ảnh đã chụp</span>
              {galleryCount !== null && (
                <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-peach-soft)] px-2 py-0.5 text-xs font-black text-[var(--kb-ink-deep)]">
                  {galleryCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Right Companion Bento Stack */}
        <div className="grid gap-4 md:col-span-5">
          <div
            style={{ ["--kb-bento-edge" as string]: "var(--kb-ink-line-strong)" }}
            className="kb-bento-card border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry-soft)] px-2.5 py-1 text-[11px] font-black text-[var(--kb-strawberry-deep)]">
                Kho khung sống động
              </span>
              <span className="kb-tabular text-2xl font-black text-[var(--kb-strawberry)]">
                {totalFramesCount !== null ? `${totalFramesCount}+` : "—"}
              </span>
            </div>
            <p className="mt-2 text-base font-black text-[var(--kb-ink-deep)]">
              Chụp cùng Idol với Ghost Overlay
            </p>
            <p className="mt-1 text-xs leading-relaxed font-bold text-[var(--kb-ink-soft)]">
              Chọn khung bên dưới để vào thẳng chế độ tạo dáng cùng khung mờ trong suốt, hoặc chụp dư 6–8 tấm rồi mới ghép khung.
            </p>
          </div>

          <div
            style={{ ["--kb-bento-edge" as string]: "var(--kb-mint-deep)" }}
            className="kb-bento-card bg-[var(--kb-mint)] p-5 text-[var(--kb-strawberry-fg)]"
          >
            <div className="flex items-center gap-2">
              <PrivacyShieldIcon className="h-5 w-5 shrink-0" />
              <p className="text-sm font-black">100% riêng tư trên máy bạn</p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed font-bold text-[var(--kb-strawberry-fg)]/90">
              Ảnh chụp được xử lý ngay trên trình duyệt và tự lưu vào bộ nhớ máy. Chỉ khi bạn chủ động tạo mã QR 24h thì ảnh tạm mới được tải lên.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
