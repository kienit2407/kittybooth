"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { InfiniteLoadSentinel } from "@/components/ui/InfiniteLoadSentinel";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import {
  stripFrameCategoryPrefix,
  type StudioFrame,
} from "../../core/studio-types";
import { CustomFrameTileButton } from "./CustomFrameTileButton";

interface FramePickerGridProps {
  frames: readonly StudioFrame[];
  totalFrames: number;
  hasMore: boolean;
  loadingMore: boolean;
  activeFrame: StudioFrame | null;
  loading: boolean;
  error: string | null;
  onLoadMore: () => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
  gridClassName: string;
  fillAvailableHeight?: boolean;
}

export function FramePickerGrid({
  frames,
  totalFrames,
  hasMore,
  loadingMore,
  activeFrame,
  loading,
  error,
  onLoadMore,
  onResetFilters,
  onRetry,
  onSelectFrame,
  gridClassName,
  fillAvailableHeight = false,
}: FramePickerGridProps) {
  if (error) {
    return (
      <div className={cn("flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/50 p-5 text-center", fillAvailableHeight && "flex-1 justify-center")}>
        <KittyMascot expression="oops" size={72} />
        <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
          Chưa tải được kho khung ảnh
        </p>
        <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">{error}</p>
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
    );
  }

  if (loading) {
    return (
      <div className={cn("grid", gridClassName)}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-tile)]"
          />
        ))}
      </div>
    );
  }

  if (frames.length === 0) {
    return (
      <div className={cn("flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center", fillAvailableHeight && "flex-1 justify-center")}>
        <KittyMascot expression="peek" size={68} />
        <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
          Không tìm thấy khung phù hợp
        </p>
        <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
          Thử xóa bộ lọc khổ ảnh hoặc đổi từ khóa tìm kiếm nhé.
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
    );
  }

  return (
    <div className="space-y-3">
      <div className={cn("grid", gridClassName)}>
        <CustomFrameTileButton onSelectFrame={onSelectFrame} />
        {frames.map((frame) => {
          const selected = activeFrame?.id === frame.id;
          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => onSelectFrame(frame)}
              className={cn(
                "group flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1.5 text-left kb-photo-card-hover kb-photo-card-hover--compact",
                selected
                  ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                  : "border-[var(--kb-ink-line)] kb-photo-card-hover--accent-solid",
              )}
            >
              <div className="bg-kb-paper-grid relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] p-1">
                <SkeletonImage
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
                {frame.slotCount} ô • {stripFrameCategoryPrefix(frame.category.name)}
              </p>
            </button>
          );
        })}
      </div>

      <InfiniteLoadSentinel
        hasMore={hasMore}
        loading={loadingMore}
        onLoadMore={onLoadMore}
        loadedCount={frames.length}
        totalCount={totalFrames}
      />
    </div>
  );
}
