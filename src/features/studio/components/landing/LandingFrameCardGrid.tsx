"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { StudioEntryLink } from "../StudioEntryLink";
import { ArrowRightPillIcon } from "@/components/icons/ArrowRightPillIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { StudioFrame } from "../../core/studio-types";

interface LandingFrameCardGridProps {
  frames: readonly StudioFrame[];
  overallTotal: number;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetCategory: () => void;
}

export function LandingFrameCardGrid({
  frames,
  overallTotal,
  loading,
  error,
  onRetry,
  onResetCategory,
}: LandingFrameCardGridProps) {
  if (loading) {
    return (
      <div className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="w-[42%] min-w-[144px] max-w-[164px] shrink-0 snap-start rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 md:w-auto md:min-w-0 md:max-w-none"
          >
            <div className="kb-skeleton aspect-[2/3] w-full rounded-[var(--kb-radius-tile)]" />
            <div className="kb-skeleton mt-2.5 h-3.5 w-4/5 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-5 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-danger)]/30 bg-[var(--kb-surface-card)] px-5 py-8 text-center">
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
      <div className="mt-5 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-5 py-10 text-center">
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

  const catalogCountLabel = overallTotal > 0 ? `${overallTotal}+` : "249+";

  return (
    <>
      <div
        data-testid="landing-frames-strip"
        className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
      >
        {frames.map((frame) => (
          <StudioEntryLink
            key={frame.id}
            href={`/studio?frameId=${frame.id}`}
            className="group flex w-[42%] min-w-[144px] max-w-[164px] shrink-0 snap-start flex-col rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-btn-neutral)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--kb-strawberry)]/60 md:w-auto md:min-w-0 md:max-w-none"
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--kb-radius-tile)] bg-[var(--kb-paper-grid)] p-2">
              <SkeletonImage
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
          </StudioEntryLink>
        ))}
      </div>

      <div className="mt-7 flex justify-center">
        <StudioEntryLink
          href="/studio"
          className="group inline-flex min-h-13 items-center gap-3 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)] pr-2.5 pl-6 font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-surface-card)] shadow-[var(--kb-shadow-stamp)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px] sm:min-h-14 sm:text-base"
        >
          <span>Mở kho {catalogCountLabel} khung trong Studio</span>
          <span className="flex size-8 items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-surface-card)] transition-transform group-hover:translate-x-0.5 sm:size-9">
            <ArrowRightPillIcon className="size-4" />
          </span>
        </StudioEntryLink>
      </div>
    </>
  );
}
