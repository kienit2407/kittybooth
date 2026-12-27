"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import Link from "next/link";
import { StudioEntryLink } from "../StudioEntryLink";
import dynamic from "next/dynamic";
import * as Tabs from "@radix-ui/react-tabs";
import { GalleryGridViewIcon } from "@/components/icons/GalleryGridViewIcon";
import { GalleryStackViewIcon } from "@/components/icons/GalleryStackViewIcon";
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

const GalleryStack = dynamic(() => import("./stack/GalleryStack").then(mod => mod.GalleryStack), {
  ssr: false,
  loading: () => <div className="mt-5 kb-skeleton h-[500px] rounded-[var(--kb-radius-bento)]" />,
});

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
  const [view, setView] = useState(() => new URLSearchParams(window.location.search).get("view") === "stack" ? "stack" : "grid");

  function changeView(next: string) {
    setView(next);
    const url = new URL(window.location.href);
    if (next === "stack") url.searchParams.set("view", "stack"); else url.searchParams.delete("view");
    window.history.replaceState(window.history.state, "", url);
  }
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
    <div className="kb-gallery-page relative min-h-dvh overflow-x-clip bg-[var(--kb-paper)]">
      {view === "grid" && <SmoothScrollProvider />}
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
          className="mt-3 overflow-hidden rounded-[var(--kb-radius-card)] sm:mt-4 sm:rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]"
        >
          <div
            className="relative flex items-center justify-between gap-2.5 overflow-hidden px-3 py-3 sm:flex-wrap sm:gap-3 sm:px-6 sm:py-4"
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
            <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none sm:gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl sm:size-14 sm:rounded-2xl border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/90 shadow-xs">
                <KittyMascot expression="print" size={46} className="size-9 sm:size-[46px]" animate />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-[family-name:var(--font-display)] text-xl sm:text-[clamp(1.45rem,3.6vw,2.1rem)] leading-tight font-extrabold text-[var(--kb-ink-deep)]">
                    Ảnh đã chụp
                  </h1>
                  {gallery.totalCount > 0 && (
                    <span className="kb-tabular hidden sm:inline-flex rounded-[var(--kb-radius-pill)] border border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-butter-fg)] shadow-[0_2px_0_var(--kb-butter-deep)]">
                      {gallery.totalCount} bộ ảnh
                    </span>
                  )}
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] leading-snug font-bold text-[var(--kb-ink)] sm:mt-1 sm:gap-1.5 sm:text-sm">
                  <PrivacyShieldIcon className="size-3.5 shrink-0 text-[var(--kb-mint-deep)] sm:size-4" />
                  <span className="sm:hidden">{gallery.totalCount > 0 ? `${gallery.totalCount} bộ ảnh · Lưu trên máy` : "Lưu trên máy này"}</span>
                  <span className="hidden sm:inline">{gallery.totalCount > 0 ? `${gallery.totalCount} bộ ảnh lưu trên trình duyệt này` : "Ảnh in được lưu trên trình duyệt này"}</span>
                </p>
              </div>
            </div>

            {gallery.totalCount > 0 && (
              <KittyButton
                variant="neutral"
                size="sm"
                aria-label="Xóa tất cả"
                className="kb-hover-icon-btn relative z-10 size-11 min-h-11 shrink-0 gap-0 rounded-[var(--kb-radius-pill)] border-[1.5px] px-0 text-xs text-[var(--kb-danger)] shadow-[0_3px_0_var(--kb-ink-line-strong)] hover:border-[var(--kb-danger)]/50 hover:bg-[var(--kb-danger-soft)] sm:h-auto sm:w-auto sm:min-h-10 sm:gap-1.5 sm:px-4"
                leftIcon={<ClearGalleryIcon className="size-[18px]" />}
                onClick={() => setConfirmClearOpen(true)}
              >
                <span className="hidden sm:inline">Xóa tất cả</span>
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

      {gallery.status === "ready" && (
        <Tabs.Root value={view} onValueChange={changeView} className="mt-3 sm:mt-5">
          <Tabs.List aria-label="Chế độ thư viện" className="relative isolate grid grid-cols-2 gap-1 rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)] p-1 sm:inline-grid">
            <span aria-hidden="true" data-testid="gallery-mode-indicator"
              className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.75rem)/2)] rounded-[10px] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform duration-300 ease-[var(--kb-ease-snappy)] motion-reduce:transition-none"
              style={{ transform: view === "stack" ? "translateX(calc(100% + 0.25rem))" : "translateX(0)" }} />
            <Tabs.Trigger value="grid" className="group relative z-10 flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-[10px] px-1.5 text-xs sm:gap-2 sm:px-3 sm:text-sm font-extrabold text-[var(--kb-ink-soft)] transition-colors data-[state=active]:text-[var(--kb-ink-deep)]">
              <GalleryGridViewIcon className="ni-icon size-[18px] shrink-0 sm:size-5" /> Lưới ảnh
            </Tabs.Trigger>
            <Tabs.Trigger value="stack" className="group relative z-10 flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-[10px] px-1.5 text-xs sm:gap-2 sm:px-3 sm:text-sm font-extrabold text-[var(--kb-ink-soft)] transition-colors data-[state=active]:text-[var(--kb-ink-deep)]">
              <GalleryStackViewIcon className="ni-icon size-[18px] shrink-0 sm:size-5" /> Hộp kỷ niệm
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="stack"><GalleryStack items={gallery.items} onOpen={setSelectedRecord} /></Tabs.Content>
          <Tabs.Content value="grid">
        {gallery.items.length === 0 ? <GalleryEmptyState /> : <section aria-label="Lưới ảnh đã chụp" className="mt-6 columns-2 gap-3.5 sm:columns-3 sm:gap-5 lg:columns-4">
          {gallery.items.map(({ record, thumbnailUrl }) => (
            <article key={record.id} className="group mb-4 inline-block w-full min-w-0 break-inside-avoid align-top sm:mb-5">
              <button
                type="button"
                onClick={() => setSelectedRecord(record)}
                className="relative block w-full cursor-pointer overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1.5 text-left shadow-[var(--kb-shadow-sticker)] sm:p-2.5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--kb-strawberry)]/60 active:translate-y-[1px]"
              >
                <div className="relative w-full overflow-hidden rounded-[calc(var(--kb-radius-card)-8px)] border border-[var(--kb-ink-line)]/75 bg-[var(--kb-paper)] p-1.5 sm:p-2.5">
                  <SkeletonImage
                    src={thumbnailUrl}
                    alt={record.frameName}
                    width={record.width}
                    height={record.height}
                    style={{ aspectRatio: `${record.width} / ${record.height}` }}
                    className="block h-auto w-full rounded-[4px] object-contain shadow-[var(--kb-print-shadow)] transition-transform duration-200 group-hover:scale-[1.03]"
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
        </section>}
          </Tabs.Content>
        </Tabs.Root>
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
