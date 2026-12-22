"use client";

import { LoadMoreFramesIcon } from "@/components/icons/LoadMoreFramesIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySheet } from "@/components/ui/KittySheet";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import type { StudioCategory, StudioFrame } from "../../core/studio-types";
import { cn } from "@/lib/utils";

interface FramePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  hasMore: boolean;
  loadingMore: boolean;
  activeFrame: StudioFrame | null;
  selectedCategory: string;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  ghostOverlayEnabled: boolean;
  ghostOpacity: number;
  onSelectCategory: (slug: string) => void;
  onChangeSearch: (query: string) => void;
  onLoadMore: () => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
  onToggleGhost: (enabled: boolean) => void;
  onChangeGhostOpacity: (opacity: number) => void;
}

export function FramePickerSheet({
  open,
  onOpenChange,
  categories,
  frames,
  totalFrames,
  hasMore,
  loadingMore,
  activeFrame,
  selectedCategory,
  searchQuery,
  loading,
  error,
  ghostOverlayEnabled,
  ghostOpacity,
  onSelectCategory,
  onChangeSearch,
  onLoadMore,
  onResetFilters,
  onRetry,
  onSelectFrame,
  onToggleGhost,
  onChangeGhostOpacity,
}: FramePickerSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Chọn khung ảnh chụp ngay"
      description="Flow B: Hiện khung Idol mờ trực tiếp trên khung ngắm để căn dáng chuẩn"
    >
      <div className="space-y-3.5">
        {/* Ghost Overlay Controls */}
        <div className="space-y-2.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-[var(--kb-ink-deep)]">
                Lớp khung mờ Ghost Overlay
              </p>
              <p className="text-[11px] font-semibold text-[var(--kb-ink-soft)]">
                Giúp căn góc mặt chuẩn cùng nhân vật / Idol trong khung
              </p>
            </div>
            <KittySwitch
              checked={ghostOverlayEnabled}
              onCheckedChange={onToggleGhost}
              ariaLabel="Bật hoặc tắt lớp khung mờ Ghost Overlay"
            />
          </div>
          {ghostOverlayEnabled && (
            <KittySlider
              label="Độ rõ khung mờ"
              min={20}
              max={85}
              value={Math.round(ghostOpacity * 100)}
              tone="strawberry"
              onValueChange={(val) => onChangeGhostOpacity(val / 100)}
            />
          )}
        </div>

        {/* Search Input */}
        <div className="relative">
          <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
          <input
            id="kb-capture-frame-search"
            name="captureFrameSearch"
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Tìm khung Idol, Hàn Quốc, Basic..."
            aria-label="Tìm kiếm khung ảnh"
            className="h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-sm font-bold text-[var(--kb-ink-deep)] placeholder:text-[var(--kb-ink-muted)]"
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={cn(
              "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              selectedCategory === "all"
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
            )}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
                selectedCategory === cat.slug
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
              )}
            >
              {cat.name} ({cat.frameCount})
            </button>
          ))}
        </div>

        {/* 7 UI States: Error / Skeleton / Empty No-Results / Complete Grid */}
        {error ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/50 p-5 text-center">
            <KittyMascot expression="oops" size={72} />
            <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
              Chưa tải được kho khung ảnh
            </p>
            <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
              {error}
            </p>
            <KittyButton
              variant="primary"
              size="sm"
              className="mt-3"
              leftIcon={<RetryActionIcon className="h-4 w-4" />}
              onClick={onRetry}
            >
              Thử tải lại
            </KittyButton>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-3 gap-2.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-tile)]"
              />
            ))}
          </div>
        ) : frames.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center">
            <KittyMascot expression="peek" size={68} />
            <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
              Không tìm thấy khung phù hợp
            </p>
            <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
              Thử xóa bộ lọc hoặc đổi từ khóa tìm kiếm nhé.
            </p>
            <KittyButton
              variant="neutral"
              size="sm"
              className="mt-3"
              onClick={onResetFilters}
            >
              Xóa bộ lọc
            </KittyButton>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              {frames.map((frame) => {
                const selected = activeFrame?.id === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => {
                      onSelectFrame(frame);
                      onOpenChange(false);
                    }}
                    className={cn(
                      "group flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1.5 text-left transition-all",
                      selected
                        ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                        : "border-[var(--kb-ink-line)] hover:border-[var(--kb-strawberry)]",
                    )}
                  >
                    <div className="kb-checkerboard flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={frame.thumbnailUrl}
                        alt={frame.name}
                        width={120}
                        height={160}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                      {frame.name}
                    </p>
                    <p className="kb-tabular text-[10px] font-bold text-[var(--kb-ink-soft)]">
                      {frame.slotCount} ô • {frame.category.name}
                    </p>
                  </button>
                );
              })}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-1">
                <KittyButton
                  variant="neutral"
                  size="sm"
                  loading={loadingMore}
                  leftIcon={<LoadMoreFramesIcon className="h-4 w-4" />}
                  onClick={onLoadMore}
                >
                  Tải thêm khung ({frames.length}/{totalFrames})
                </KittyButton>
              </div>
            )}
          </div>
        )}
      </div>
    </KittySheet>
  );
}
