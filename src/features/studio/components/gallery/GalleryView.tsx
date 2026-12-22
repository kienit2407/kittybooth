"use client";

import Link from "next/link";
import { useState } from "react";
import { ClearGalleryIcon } from "@/components/icons/ClearGalleryIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { PrivacyShieldIcon } from "@/components/icons/PrivacyShieldIcon";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyErrorBoundary } from "@/components/ui/KittyErrorBoundary";
import type { GalleryCaptureRecord } from "../../core/gallery-db";
import { useLocalGallery } from "../../hooks/useLocalGallery";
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
    <main className="mx-auto min-h-dvh max-w-6xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-12">
      <header className="flex items-center justify-between gap-2 border-b border-[var(--kb-ink-line)] pb-4">
        <Link
          href="/"
          aria-label="Về trang chủ KittyBooth"
          className="flex min-h-11 items-center gap-2 text-lg font-black text-[var(--kb-ink-deep)]"
        >
          <ReturnHomeIcon />
          KittyBooth
        </Link>
        {gallery.totalCount > 0 && (
          <Link
            href="/studio"
            className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-4 text-sm font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform active:translate-y-[2px]"
          >
            <StudioCameraNavIcon
              style={{
                ["--ni-main" as string]: "var(--kb-strawberry-fg)",
                ["--ni-cut" as string]: "var(--kb-strawberry)",
              }}
            />
            Chụp ảnh
          </Link>
        )}
      </header>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-[clamp(1.5rem,4vw,2.25rem)] font-extrabold">
            Ảnh đã chụp
          </h1>
          {gallery.totalCount > 0 && <KittyMascot expression="peek" size={36} animate={false} />}
        </div>
        {gallery.totalCount > 0 && (
          <KittyButton
            variant="ghost"
            className="px-0 text-xs text-[var(--kb-ink-soft)] hover:text-[var(--kb-danger)]"
            leftIcon={<ClearGalleryIcon className="size-4" />}
            onClick={() => setConfirmClearOpen(true)}
          >
            Xóa tất cả
          </KittyButton>
        )}
      </div>
      <p className="mt-1 flex items-center gap-2 text-sm text-[var(--kb-ink-soft)]">
        <PrivacyShieldIcon className="size-4 shrink-0" />
        {gallery.totalCount > 0
          ? `${gallery.totalCount} bộ ảnh lưu trên trình duyệt này`
          : "Ảnh in được lưu trên trình duyệt này"}
      </p>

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
        <section className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,clamp(126px,35vw,224px)),1fr))] gap-4">
          {gallery.items.map(({ record, thumbnailUrl }) => (
            <article
              key={record.id}
              className="group flex min-w-0 flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedRecord(record)}
                className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[var(--kb-radius-tile)] bg-[var(--kb-paper-grid)] p-3 text-left transition-colors hover:bg-[var(--kb-paper-deep)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailUrl}
                  alt={record.frameName}
                  className="mx-auto h-full w-auto object-contain drop-shadow-[0_4px_4px_var(--kb-ink-line-strong)]"
                />
                {record.videoBlob && (
                  <span className="absolute top-2 right-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)] shadow-sm">
                    + Video
                  </span>
                )}
              </button>

              <div className="mt-2 flex items-center justify-between gap-1">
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
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] text-[var(--kb-ink-soft)] transition-colors hover:bg-[var(--kb-danger-soft)] hover:text-[var(--kb-danger)]"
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
        title="Xóa tất cả ảnh và video?"
        description="Bạn không thể khôi phục ảnh và video đã xóa ở bước này."
        footer={
          <>
            <KittyButton
              variant="neutral"
              size="sm"
              onClick={() => setConfirmClearOpen(false)}
            >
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
    </main>
  );
}

export function GalleryView() {
  return (
    <KittyErrorBoundary fallbackTitle="Không mở được thư viện ảnh">
      <GalleryContent />
    </KittyErrorBoundary>
  );
}
