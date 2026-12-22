"use client";

import Link from "next/link";
import { LoadMoreFramesIcon } from "@/components/icons/LoadMoreFramesIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { StudioFrame } from "../../core/studio-types";

interface LandingFrameCardGridProps {
  frames: readonly StudioFrame[];
  total: number;
  hasMore: boolean;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  onRetry: () => void;
  onResetCategory: () => void;
  onLoadMore: () => void;
}

export function LandingFrameCardGrid({
  frames,
  total,
  hasMore,
  loading,
  loadingMore,
  error,
  onRetry,
  onResetCategory,
  onLoadMore,
}: LandingFrameCardGridProps) {
  if (loading) {
    return (
      <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5"
          >
            <div className="kb-skeleton aspect-[2/3] w-full rounded-[var(--kb-radius-tile)]" />
            <div className="kb-skeleton mt-2.5 h-3.5 w-4/5 rounded-full" />
            <div className="kb-skeleton mt-1.5 h-3 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-danger)]/30 bg-[var(--kb-surface-card)] px-5 py-8 text-center">
        <KittyMascot expression="oops" size={88} />
        <p className="mt-2 text-base font-black text-[var(--kb-ink-deep)]">
          Không tải được kho khung ảnh
        </p>
        <p className="mt-1 max-w-md text-xs font-semibold text-[var(--kb-ink-soft)]">
          {error} Kiểm tra kết nối mạng rồi bấm thử lại nhé.
        </p>
        <KittyButton
          variant="primary"
          size="sm"
          className="mt-4"
          leftIcon={<RetryActionIcon className="h-4 w-4" />}
          onClick={onRetry}
        >
          Thử tải lại khung
        </KittyButton>
      </div>
    );
  }

  if (frames.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-5 py-10 text-center">
        <KittyMascot expression="peek" size={84} />
        <p className="mt-2 text-base font-black text-[var(--kb-ink-deep)]">
          Chưa có khung nào trong danh mục này
        </p>
        <KittyButton
          variant="neutral"
          size="sm"
          className="mt-3"
          onClick={onResetCategory}
        >
          Xem tất cả khung nổi bật
        </KittyButton>
      </div>
    );
  }

  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {frames.map((frame) => (
          <Link
            key={frame.id}
            href={`/studio?frameId=${frame.id}`}
            className="group flex flex-col rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-btn-neutral)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--kb-strawberry)]/60"
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--kb-radius-tile)] bg-[var(--kb-paper-grid)] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={frame.thumbnailUrl}
                alt={frame.name}
                loading="lazy"
                className="h-full w-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-[1.04]"
              />
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 px-0.5 text-xs font-extrabold text-[var(--kb-ink-deep)] group-hover:text-[var(--kb-strawberry)] sm:text-sm">
              <span className="min-w-0 flex-1 truncate">{frame.name}</span>
              <span className="kb-tabular shrink-0 rounded-full bg-[var(--kb-paper-grid)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--kb-ink-soft)]">
                {frame.slotCount} ô
              </span>
            </p>
          </Link>
        ))}
      </div>

      {hasMore && (
        <div className="mt-5 flex justify-center">
          <KittyButton
            variant="neutral"
            size="md"
            loading={loadingMore}
            leftIcon={<LoadMoreFramesIcon className="h-4 w-4" />}
            onClick={onLoadMore}
          >
            Xem thêm khung ({frames.length}/{total})
          </KittyButton>
        </div>
      )}
    </>
  );
}
