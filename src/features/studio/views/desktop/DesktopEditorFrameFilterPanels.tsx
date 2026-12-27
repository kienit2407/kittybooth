"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { InfiniteLoadSentinel } from "@/components/ui/InfiniteLoadSentinel";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import { FRAME_LAYOUT_CHIPS } from "../../core/editor-ink";
import {
  isBasicFrameCategory,
  type BasicFrameBackground,
} from "../../core/editor-types";
import {
  stripFrameCategoryPrefix,
  type StudioFrame,
} from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { BasicColorPickerSection } from "../mobile/BasicColorPickerSection";
import { CustomFrameTileButton } from "../../components/capture/CustomFrameTileButton";

export function DesktopFramePanel({
  catalog,
  activeFrame,
  basicBg,
  onSelectFrame,
  onChangeBasicBg,
}: {
  catalog: UseStudioCatalogResult;
  activeFrame: StudioFrame | null;
  basicBg: BasicFrameBackground;
  onSelectFrame: (frame: StudioFrame) => void;
  onChangeBasicBg: (patch: Partial<BasicFrameBackground>) => void;
}) {
  return (
    <div className="space-y-3">
      {isBasicFrameCategory(activeFrame) && (
        <BasicColorPickerSection
          basicBg={basicBg}
          onChangeBasicBg={onChangeBasicBg}
        />
      )}

      <div className="relative">
        <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
        <input
          id="kb-desktop-editor-frame-search"
          name="editorFrameSearch"
          type="search"
          value={catalog.searchQuery}
          onChange={(e) => catalog.setSearchQuery(e.target.value)}
          aria-label="Tìm khung ảnh"
          placeholder="Tìm khung ảnh"
          className="h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-xs font-bold text-[var(--kb-ink-deep)]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo khổ ảnh">
        <span className="pr-0.5 text-[11px] font-black text-[var(--kb-ink-soft)]">Khổ ảnh:</span>
        {FRAME_LAYOUT_CHIPS.map((chip) => {
          const active = catalog.selectedLayoutPreset === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => catalog.setSelectedLayoutPreset(chip.id)}
              className={cn(
                "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 text-xs font-extrabold transition-colors",
                active
                  ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo danh mục">
        <button
          type="button"
          aria-pressed={catalog.selectedCategory === "all"}
          onClick={() => catalog.setSelectedCategory("all")}
          className={cn(
            "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
            catalog.selectedCategory === "all"
              ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
          )}
        >
          Tất cả
        </button>
        {catalog.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={catalog.selectedCategory === cat.slug}
            onClick={() => catalog.setSelectedCategory(cat.slug)}
            className={cn(
              "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              catalog.selectedCategory === cat.slug
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
            )}
          >
            {stripFrameCategoryPrefix(cat.name)}
          </button>
        ))}
      </div>

      {catalog.error ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)]/50 p-4 text-center">
          <KittyMascot expression="oops" size={64} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            {catalog.error}
          </p>
          <KittyButton
            variant="primary"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="h-3.5 w-3.5" />}
            onClick={catalog.retry}
          >
            Thử tải lại khung
          </KittyButton>
        </div>
      ) : catalog.loading && catalog.frames.length === 0 ? (
        <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="kb-skeleton aspect-[3/4] w-full rounded-[var(--kb-radius-tile)]"
            />
          ))}
        </div>
      ) : catalog.frames.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center">
          <KittyMascot expression="peek" size={64} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Không tìm thấy khung ảnh phù hợp
          </p>
          <KittyButton
            variant="neutral"
            size="sm"
            className="mt-3"
            onClick={catalog.resetFilters}
          >
            Xem tất cả khung
          </KittyButton>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-3">
          <CustomFrameTileButton onSelectFrame={onSelectFrame} />
          {catalog.frames.map((frame) => {
            const active = activeFrame?.id === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFrame(frame)}
                className={cn(
                  "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-colors",
                  active
                    ? "border-[var(--kb-strawberry)] shadow-[0_3px_0_var(--kb-strawberry)]"
                    : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
                )}
              >
                <div className="bg-[var(--kb-paper-grid)] relative aspect-[3/4] w-full overflow-hidden rounded-[var(--kb-radius-sm)] p-1">
                  <SkeletonImage
                    src={frame.thumbnailUrl}
                    alt={frame.name}
                    width={140}
                    height={186}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2 w-full truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  {frame.name}
                </p>
                <span className="text-xs text-[var(--kb-ink-soft)]">{frame.slotCount} ô</span>
              </button>
            );
          })}
        </div>
      )}

      <InfiniteLoadSentinel
        hasMore={catalog.hasMore && !catalog.error}
        loading={catalog.loading || catalog.loadingMore}
        onLoadMore={catalog.loadMore}
        loadedCount={catalog.frames.length}
        totalCount={catalog.totalFrames}
      />
    </div>
  );
}
