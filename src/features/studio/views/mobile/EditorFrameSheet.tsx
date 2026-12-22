"use client";

import { LoadMoreFramesIcon } from "@/components/icons/LoadMoreFramesIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import {
  isBasicFrameCategory,
  type BasicFrameBackground,
} from "../../core/editor-types";
import type { StudioFrame } from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { BasicColorPickerSection } from "./BasicColorPickerSection";

interface EditorFrameSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: UseStudioCatalogResult;
  activeFrame: StudioFrame | null;
  basicBg: BasicFrameBackground;
  onSelectFrame: (frame: StudioFrame) => void;
  onChangeBasicBg: (patch: Partial<BasicFrameBackground>) => void;
}

export function EditorFrameSheet({
  open,
  onOpenChange,
  catalog,
  activeFrame,
  basicBg,
  onSelectFrame,
  onChangeBasicBg,
}: EditorFrameSheetProps) {
  const showBasicPicker = isBasicFrameCategory(activeFrame);

  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Kho khung ảnh KittyBooth"
      description={
        catalog.totalFrames > 0
          ? `Đang hiển thị ${catalog.frames.length}/${catalog.totalFrames} khung`
          : "Chọn khung yêu thích hoặc đổi màu khung Basic"
      }
    >
      <div className="space-y-3.5">
        {showBasicPicker && (
          <BasicColorPickerSection
            basicBg={basicBg}
            onChangeBasicBg={onChangeBasicBg}
          />
        )}

        <div className="relative">
          <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
          <input
            id="kb-editor-frame-search"
            name="editorFrameSearch"
            type="search"
            value={catalog.searchQuery}
            onChange={(e) => catalog.setSearchQuery(e.target.value)}
            placeholder="Tìm khung Basic, Idol, Cartoon..."
            aria-label="Tìm kiếm khung ảnh trong Editor"
            className="h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-sm font-bold text-[var(--kb-ink-deep)] placeholder:text-[var(--kb-ink-muted)]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => catalog.setSelectedCategory("all")}
            className={cn(
              "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              catalog.selectedCategory === "all"
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
            )}
          >
            Tất cả
          </button>
          {catalog.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => catalog.setSelectedCategory(cat.slug)}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
                catalog.selectedCategory === cat.slug
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
              )}
            >
              {cat.name} ({cat.frameCount})
            </button>
          ))}
        </div>

        {catalog.error ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/50 p-5 text-center">
            <KittyMascot expression="oops" size={68} />
            <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
              Chưa tải được kho khung ảnh
            </p>
            <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
              {catalog.error}
            </p>
            <KittyButton
              variant="primary"
              size="sm"
              className="mt-3"
              leftIcon={<RetryActionIcon className="h-4 w-4" />}
              onClick={catalog.retry}
            >
              Thử tải lại
            </KittyButton>
          </div>
        ) : catalog.loading ? (
          <div className="grid grid-cols-3 gap-2.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-tile)]"
              />
            ))}
          </div>
        ) : catalog.frames.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center">
            <KittyMascot expression="peek" size={64} />
            <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
              Không tìm thấy khung phù hợp
            </p>
            <KittyButton
              variant="neutral"
              size="sm"
              className="mt-3"
              onClick={catalog.resetFilters}
            >
              Xóa bộ lọc
            </KittyButton>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              {catalog.frames.map((frame) => {
                const selected = activeFrame?.id === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => onSelectFrame(frame)}
                    className={cn(
                      "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1.5 text-left transition-all",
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

            {catalog.hasMore && (
              <div className="flex justify-center pt-1">
                <KittyButton
                  variant="neutral"
                  size="sm"
                  loading={catalog.loadingMore}
                  leftIcon={<LoadMoreFramesIcon className="h-4 w-4" />}
                  onClick={catalog.loadMore}
                >
                  Tải thêm khung ({catalog.frames.length}/{catalog.totalFrames})
                </KittyButton>
              </div>
            )}
          </div>
        )}
      </div>
    </KittySheet>
  );
}
