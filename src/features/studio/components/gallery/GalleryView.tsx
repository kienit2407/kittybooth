"use client";

import Link from "next/link";
import { StudioEntryLink } from "../StudioEntryLink";
import { useState } from "react";
import { ClearGalleryIcon } from "@/components/icons/ClearGalleryIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { PrivacyShieldIcon } from "@/components/icons/PrivacyShieldIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { VersionFooterBadge } from "@/features/updates/components/VersionFooterBadge";
import type { GalleryCaptureRecord } from "../../core/gallery-db";
import { useLocalGallery } from "../../hooks/useLocalGallery";
import { FairyLightGarland, StudioBackdropAccents } from "../../views/desktop/DesktopBoothDecor";
import { ScrollPawTrail } from "../landing/ScrollPawTrail";
import { GalleryDetailDialog } from "./GalleryDetailDialog";
import {
  GalleryEmptyState,
  GalleryErrorState,
  GalleryLoadingSkeleton,
} from "./GalleryEmptyErrorStates";

function formatShortDate(timestamp: number): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

function GalleryContent() {
  const gallery = useLocalGallery();
  const [selectedRecord, setSelectedRecord] = useState<GalleryCaptureRecord | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleConfirmClearAll = async () => {
    if (clearing) return;
    setClearing(true);
    try {
      const ok = await gallery.clearAll();
      if (ok) setConfirmClearOpen(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[var(--kb-paper)]">
      <SmoothScrollProvider />
      <ScrollPawTrail />
      <div className="hidden lg:block">
        <StudioBackdropAccents />
      </div>

      {/* Soft Nyan-inspired pastel sunrise top wash with drifting sky clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, var(--kb-sky-hero-mid) 0%, var(--kb-sky-hero-low) 58%, transparent 100%)",
        }}
      >
        <DriftingCloudLayer
          variant="sky"
          speed={48}
          delay={-10}
          opacityClassName="opacity-55"
          blurClassName="blur-[4px]"
        />
      </div>

      <main className="relative z-10 flex min-h-dvh mx-auto max-w-6xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10 sm:px-6">
        <header className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-pill)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 px-3.5 py-2 shadow-[var(--kb-shadow-soft)] backdrop-blur-md sm:px-5">
          <Link
            href="/"
            aria-label="Về trang chủ KittyBooth"
            className="group flex min-h-11 items-center gap-2 font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--kb-ink-deep)] sm:text-2xl"
          >
            <KittyMascot expression="peek" size={36} className="translate-y-0.5" />
            <span>
              kitty<span className="text-[var(--kb-strawberry)]">booth</span>
            </span>
          </Link>

          <StudioEntryLink
            href="/studio"
            className="kb-hover-icon-btn group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-4 text-xs font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:px-5 sm:text-sm"
          >
            <StudioCameraNavIcon
              className="size-[22px]"
              style={{
                ["--ni-main" as string]: "var(--kb-surface-card)",
                ["--ni-cut" as string]: "var(--kb-strawberry)",
              }}
            />
            <span>{gallery.totalCount > 0 ? "Chụp bộ mới" : "Vào chụp"}</span>
          </StudioEntryLink>
        </header>

        <FairyLightGarland className="mt-1 hidden sm:block" />

        {/* Two-Tone Nyan Stationery Banner Card */}
        <section
          className="mt-4 overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]"
        >
          <div
            className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden px-5 py-4 sm:px-6"
            style={{
              background:
                "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-peach-soft) 62%, var(--kb-strawberry-soft) 100%)",
            }}
          >
            <DriftingCloudLayer
              variant="banner"
              speed={28}
              delay={-6}
              opacityClassName="opacity-65"
              sparkles
            />
            <div className="relative z-10 flex items-center gap-3.5">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/90 shadow-xs">
                <KittyMascot expression="print" size={46} animate />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-[family-name:var(--font-display)] text-[clamp(1.45rem,3.6vw,2.1rem)] leading-tight font-extrabold text-[var(--kb-ink-deep)]">
                    Ảnh đã chụp.
                  </h1>
                  {gallery.totalCount > 0 && (
                    <span className="kb-tabular rounded-[var(--kb-radius-pill)] border border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-butter-fg)] shadow-[0_2px_0_var(--kb-butter-deep)]">
                      {gallery.totalCount} bộ ảnh
                    </span>
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[var(--kb-ink)] sm:text-sm">
                  <PrivacyShieldIcon className="size-4 shrink-0 text-[var(--kb-mint-deep)]" />
                  {gallery.totalCount > 0
                    ? `${gallery.totalCount} bộ ảnh lưu trên trình duyệt này`
                    : "Ảnh in được lưu trên trình duyệt này"}
                </p>
              </div>
            </div>

            {gallery.totalCount > 0 && (
              <KittyButton
                variant="neutral"
                size="sm"
                className="kb-hover-icon-btn relative z-10 rounded-[var(--kb-radius-pill)] border-[1.5px] px-4 text-xs text-[var(--kb-danger)] shadow-[0_3px_0_var(--kb-ink-line-strong)] hover:border-[var(--kb-danger)]/50 hover:bg-[var(--kb-danger-soft)]"
                leftIcon={<ClearGalleryIcon className="size-[18px]" />}
                onClick={() => setConfirmClearOpen(true)}
              >
                Xóa tất cả
              </KittyButton>
            )}
          </div>
        </section>

      {gallery.status === "loading" && <GalleryLoadingSkeleton />}

      {(gallery.status === "error" || gallery.status === "unsupported") && (
        <GalleryErrorState
          message={gallery.errorMessage}
          onRetry={() => void gallery.refresh()}
        />
      )}

      {gallery.status === "ready" && gallery.items.length === 0 && (
        <GalleryEmptyState />
      )}

      {gallery.status === "ready" && gallery.items.length > 0 && (
        <section className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {gallery.items.map(({ record, thumbnailUrl }) => (
            <article key={record.id} className="group flex min-w-0 flex-col">
              <button
                type="button"
                onClick={() => setSelectedRecord(record)}
                className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 text-left shadow-[var(--kb-shadow-sticker)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--kb-strawberry)]/60 active:translate-y-[1px]"
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[calc(var(--kb-radius-card)-8px)] border border-[var(--kb-ink-line)]/75 bg-[var(--kb-paper)] p-2.5 sm:p-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailUrl}
                    alt={record.frameName}
                    className="max-h-full max-w-full rounded-[4px] object-contain shadow-[var(--kb-print-shadow)] transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                {record.videoBlob && (
                  <span className="absolute top-4 right-4 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-2.5 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]">
                    + Video
                  </span>
                )}
              </button>

              <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[var(--kb-ink-deep)]">
                    {record.frameName}
                  </p>
                  <p className="kb-tabular mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
                    {formatShortDate(record.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Xóa ảnh ${record.frameName}`}
                  onClick={() => gallery.deleteItemWithUndo(record.id)}
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] text-[var(--kb-ink-soft)] transition-colors hover:bg-[var(--kb-danger-soft)] hover:text-[var(--kb-danger)]"
                >
                  <DeleteRecordIcon className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <GalleryDetailDialog
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onDelete={(id) => gallery.deleteItemWithUndo(id)}
      />

      <KittyDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        headerTheme="peach"
        mascotExpression="oops"
        title="Xóa tất cả ảnh và video?"
        description="Bạn không thể khôi phục ảnh và video đã xóa ở bước này."
        footer={
          <>
            <KittyButton variant="neutral" size="sm" onClick={() => setConfirmClearOpen(false)}>
              Giữ lại
            </KittyButton>
            <KittyButton
              variant="danger"
              size="sm"
              loading={clearing}
              onClick={() => void handleConfirmClearAll()}
            >
              Xóa toàn bộ ({gallery.totalCount})
            </KittyButton>
          </>
        }
      >
        <p className="text-sm font-semibold text-[var(--kb-ink-soft)]">
          Tải những ảnh cần giữ về máy trước khi xóa.
        </p>
      </KittyDialog>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--kb-ink-line)]/70 pt-6 text-xs font-bold text-[var(--kb-ink-soft)]">
        <span>© {new Date().getFullYear()} KittyBooth</span>
        <VersionFooterBadge />
      </footer>
      </main>
    </div>
  );
}

export function GalleryView() {
  return (
    <KittyErrorBoundary fallbackTitle="Không mở được thư viện ảnh">
      <GalleryContent />
    </KittyErrorBoundary>
  );
}
