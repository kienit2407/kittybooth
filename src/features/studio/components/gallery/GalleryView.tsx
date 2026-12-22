"use client";

import Link from "next/link";
import { useState } from "react";
import { ClearGalleryIcon } from "@/components/icons/ClearGalleryIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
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
    <main className="mx-auto min-h-dvh max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Về trang chủ KittyBooth"
            className="flex h-11 w-11 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
          >
            <ReturnHomeIcon className="h-5 w-5" />
          </Link>

          <div className="group flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-peach-soft)]">
              <GalleryAlbumNavIcon
                className="h-6 w-6"
                style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
              />
            </div>
            <div>
              <h1 className="text-xl leading-tight font-black text-[var(--kb-ink-deep)] sm:text-2xl">
                Ảnh đã chụp
              </h1>
              <p className="kb-tabular text-xs font-bold text-[var(--kb-ink-soft)]">
                {gallery.status === "ready"
                  ? `${gallery.totalCount} khoảnh khắc trên trình duyệt này`
                  : "Kho ảnh cá nhân cục bộ"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {gallery.status === "ready" && gallery.totalCount > 0 && (
            <KittyButton
              variant="neutral"
              size="sm"
              leftIcon={<ClearGalleryIcon className="h-4 w-4 text-[var(--kb-danger)]" />}
              onClick={() => setConfirmClearOpen(true)}
            >
              Xóa tất cả
            </KittyButton>
          )}

          <Link
            href="/studio"
            className="group inline-flex min-h-10 items-center gap-2 rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-4 text-sm font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform active:translate-y-[2px]"
          >
            <StudioCameraNavIcon
              className="h-4 w-4"
              style={{
                ["--ni-main" as string]: "var(--kb-surface-card)",
                ["--ni-cut" as string]: "var(--kb-strawberry)",
              }}
            />
            <span>Chụp ảnh mới</span>
          </Link>
        </div>
      </header>

      <div className="mt-5 flex items-center gap-2.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-mint-soft)]/70 px-3.5 py-2.5 text-xs font-bold text-[var(--kb-ink-deep)]">
        <PrivacyShieldIcon className="h-4 w-4 shrink-0 text-[var(--kb-mint-deep)]" />
        <span>
          Ảnh & video trong mục này được lưu <strong>100% riêng tư trên máy bạn (IndexedDB)</strong> — không gửi lên máy chủ, xem lại ngay cả khi ngoại tuyến.
        </span>
      </div>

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
        <section className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {gallery.items.map(({ record, thumbnailUrl }) => (
            <article
              key={record.id}
              className="group flex flex-col overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-soft)] transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => setSelectedRecord(record)}
                className="kb-checkerboard relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] p-2 text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailUrl}
                  alt={record.frameName}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                />
                {record.videoBlob && (
                  <span className="absolute top-2 right-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)] shadow-sm">
                    + Video
                  </span>
                )}
              </button>

              <div className="mt-2.5 flex items-start justify-between gap-1.5 px-0.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
                    {record.frameName}
                  </p>
                  <p className="kb-tabular mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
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
        title="Xóa toàn bộ Ảnh đã chụp?"
        description="Hành động này sẽ xóa hết ảnh và video đang lưu trong bộ nhớ trình duyệt này và không thể hoàn tác."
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
          Nếu có tấm ảnh nào bạn muốn giữ, hãy bấm tải về máy trước khi dọn sạch thư viện nhé.
        </p>
      </KittyDialog>
    </main>
  );
}

export function GalleryView() {
  return (
    <KittyErrorBoundary fallbackTitle="Kho Ảnh đã chụp vừa gặp trục trặc nhỏ">
      <GalleryContent />
    </KittyErrorBoundary>
  );
}
