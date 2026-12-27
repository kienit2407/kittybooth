"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { InfiniteLoadSentinel } from "@/components/ui/InfiniteLoadSentinel";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import { stripFrameCategoryPrefix, type StudioFrame } from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { CustomFrameTileButton } from "../../components/capture/CustomFrameTileButton";

interface EditorFrameSheetGridProps {
  catalog: UseStudioCatalogResult;
  activeFrame: StudioFrame | null;
  onSelectFrame: (frame: StudioFrame) => void;
}

export function EditorFrameSheetGrid({
  catalog,
  activeFrame,
  onSelectFrame,
}: EditorFrameSheetGridProps) {
  if (catalog.error) {
    return (
      <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/50 p-5 text-center">
        <KittyMascot expression="oops" size={64} />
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
    );
  }

  if (catalog.loading && catalog.frames.length === 0) {
    return (
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-tile)]"
          />
        ))}
      </div>
    );
  }

  if (catalog.frames.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center">
        <KittyMascot expression="peek" size={60} />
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
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2.5">
        <CustomFrameTileButton onSelectFrame={onSelectFrame} />
        {catalog.frames.map((frame) => {
          const selected = activeFrame?.id === frame.id;
          return (
            <button
              key={frame.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectFrame(frame)}
              className={cn(
                "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1.5 text-left transition-colors",
                selected
                  ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                  : "border-[var(--kb-ink-line)] hover:border-[var(--kb-strawberry)]",
              )}
            >
              <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] bg-[var(--kb-paper-grid)] p-1">
                <SkeletonImage
                  src={frame.thumbnailUrl}
                  alt={frame.name}
                  width={120}
                  height={160}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p className="mt-1.5 w-full truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                {frame.name}
              </p>
              <p className="kb-tabular text-[10px] font-bold text-[var(--kb-ink-soft)]">
                {frame.slotCount} ô • {stripFrameCategoryPrefix(frame.category.name)}
              </p>
            </button>
          );
        })}
      </div>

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
