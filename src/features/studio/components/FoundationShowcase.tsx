"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import {
  KittyMascot,
  type MascotExpression,
} from "@/components/ui/KittyMascot";
import { kittyToast } from "@/components/ui/KittyToast";
import { FoundationStatusCard } from "./FoundationStatusCard";
import { FoundationTiles } from "./FoundationTiles";

export function FoundationShowcase() {
  const [expression, setExpression] = useState<MascotExpression>("camera");

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="group flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-btn-neutral)]">
            <StudioCameraNavIcon
              className="h-7 w-7"
              style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
            />
          </div>
          <div>
            <p className="text-xl leading-none font-black tracking-tight text-[var(--kb-ink-deep)]">
              KittyBooth
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
              Nền tảng Photobooth Pastel • Phase 1 Ready
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2.5">
          <Link
            href="/khong-ton-tai"
            prefetch={false}
            className="inline-flex min-h-10 items-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 text-sm font-extrabold text-[var(--kb-ink)] transition-colors hover:bg-[var(--kb-paper-grid)]"
          >
            Xem trang 404
          </Link>
          <Link
            href="/admin"
            className="group inline-flex min-h-10 items-center gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
          >
            <AdminShieldNavIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-lavender)" }}
            />
            <span>Quản trị</span>
          </Link>
        </nav>
      </header>

      <section className="mt-8 grid gap-5 md:grid-cols-12">
        <div
          style={{ ["--kb-bento-edge" as string]: "var(--kb-butter-deep)" }}
          className="kb-bento-card flex flex-col justify-between bg-[var(--kb-butter)] p-6 text-[var(--kb-ink-deep)] md:col-span-7"
        >
          <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <span className="inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/90 px-3 py-1 text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Kem ấm • Dâu đào • Bơ sữa
              </span>
              <h1 className="mt-3 text-3xl leading-tight font-black text-[var(--kb-ink-deep)] sm:text-4xl">
                Chụp ảnh photobooth siêu xinh ngay trên trình duyệt
              </h1>
              <p className="mt-2.5 text-[15px] font-bold text-[var(--kb-ink)]/85">
                Khung ảnh idol trong suốt, filter Hàn Quốc 60fps và linh vật mèo
                KittyBooth đồng hành từng khoảnh khắc.
              </p>
            </div>
            <KittyMascot expression={expression} size={118} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/studio"
              className="group inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-[var(--kb-radius-tile)] bg-[var(--kb-strawberry)] px-6 text-base font-extrabold tracking-tight text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-[transform,box-shadow,filter] duration-[var(--kb-dur-fast)] ease-[var(--kb-ease-standard)] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)]"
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

            <KittyButton
              variant="neutral"
              size="lg"
              leftIcon={
                <GalleryAlbumNavIcon
                  className="h-5 w-5"
                  style={{ ["--ni-main" as string]: "var(--kb-peach)" }}
                />
              }
              onClick={() =>
                kittyToast.info({
                  id: "gallery-preview",
                  title: "Ảnh đã chụp (IndexedDB)",
                  description:
                    "Kho ảnh cục bộ bảo mật riêng tư sẽ mở ở Phase 6.",
                  action: {
                    label: "Hoàn tác thử",
                    onClick: () =>
                      kittyToast.success({
                        id: "undo-demo",
                        title: "Đã hoàn tác thành công",
                      }),
                  },
                })
              }
            >
              Ảnh đã chụp
            </KittyButton>
          </div>
        </div>

        <FoundationStatusCard
          expression={expression}
          onSelectExpression={setExpression}
        />
      </section>

      <FoundationTiles />
    </main>
  );
}
