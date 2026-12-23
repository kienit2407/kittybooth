"use client";

import { useState } from "react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { NextPageIcon } from "@/components/icons/NextPageIcon";
import { PrevPageIcon } from "@/components/icons/PrevPageIcon";
import { ZoomPoseIcon } from "@/components/icons/ZoomPoseIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { POSE_CATEGORY_LABELS } from "../../core/pose-catalog";
import type { PoseGuideMode } from "../../core/studio-types";
import { useStudioPoses } from "../../hooks/useStudioPoses";

interface PoseGuideOverlayProps {
  mode: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPoseId: (id: string) => void;
  onDismiss: () => void;
}

export function PoseGuideOverlay({
  mode,
  selectedPoseId,
  onSelectPoseId,
  onDismiss,
}: PoseGuideOverlayProps) {
  const { items } = useStudioPoses(mode);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (mode === "off" || items.length === 0) return null;

  const foundIndex = selectedPoseId
    ? items.findIndex((item) => item.id === selectedPoseId)
    : -1;
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const activePose = items[activeIndex];
  if (!activePose) return null;

  const handleStep = (delta: number) => {
    const nextIndex = (activeIndex + delta + items.length) % items.length;
    const next = items[nextIndex];
    if (next) onSelectPoseId(next.id);
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[var(--z-sticky)]">
        {/* Picture-in-Picture Real Pose Reference Card tucked cleanly in top-left corner */}
        <aside
          aria-label="Thẻ ảnh mẫu gợi ý tạo dáng"
          className="pointer-events-auto absolute top-2 left-2 w-[118px] rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/96 p-1.5 shadow-[var(--kb-shadow-sticker)] backdrop-blur-xs sm:top-3 sm:left-3 sm:w-[168px]"
        >
          <div className="mb-1 flex items-center justify-between gap-1 px-0.5">
            <span className="truncate rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2 py-0.5 text-[9.5px] font-black text-[var(--kb-ink-deep)]">
              {POSE_CATEGORY_LABELS[activePose.category]}
            </span>
            <button
              type="button"
              aria-label="Ẩn thẻ gợi ý tạo dáng"
              onClick={onDismiss}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] transition-colors hover:bg-[var(--kb-danger-soft)] hover:text-[var(--kb-danger)]"
            >
              <CloseModalIcon className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            aria-label={`Phóng to ảnh mẫu ${activePose.title}`}
            onClick={() => setZoomOpen(true)}
            className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[12px] border border-[var(--kb-ink-line)]/80 bg-[var(--kb-paper)] p-1 transition-transform active:scale-[0.98]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePose.imageUrl}
              alt={activePose.title}
              className="size-full rounded-[8px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
            />
            <span className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kb-ink-deep)]/72 text-[var(--kb-surface-card)] shadow-xs">
              <ZoomPoseIcon className="h-3.5 w-3.5" />
            </span>
          </button>

          <p className="mt-1 truncate px-0.5 text-[11px] font-extrabold text-[var(--kb-ink-deep)]">
            {activePose.title}
          </p>

          <div className="mt-1 flex items-center justify-between gap-1">
            <button
              type="button"
              aria-label="Dáng trước"
              onClick={() => handleStep(-1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-95"
            >
              <PrevPageIcon className="size-3.5" />
            </button>
            <span className="kb-tabular text-[10.5px] font-extrabold text-[var(--kb-ink-soft)]">
              {activeIndex + 1}/{items.length}
            </span>
            <button
              type="button"
              aria-label="Dáng tiếp theo"
              onClick={() => handleStep(1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-95"
            >
              <NextPageIcon className="size-3.5" />
            </button>
          </div>
        </aside>
      </div>

      <KittyDialog
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        title={activePose.title}
        description={`Gợi ý tạo dáng · ${POSE_CATEGORY_LABELS[activePose.category]} (${activeIndex + 1}/${items.length})`}
        className="w-[min(680px,calc(100vw-24px))]"
      >
        <div className="space-y-3.5">
          <div className="flex max-h-[60dvh] items-center justify-center overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePose.imageUrl}
              alt={activePose.title}
              className="max-h-[54dvh] max-w-full rounded-[var(--kb-radius-sm)] object-contain shadow-[var(--kb-print-shadow)]"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <KittyButton
              variant="neutral"
              size="sm"
              leftIcon={<PrevPageIcon className="size-4" />}
              onClick={() => handleStep(-1)}
            >
              Dáng trước
            </KittyButton>
            <KittyButton
              variant="primary"
              size="sm"
              onClick={() => setZoomOpen(false)}
            >
              Áp dụng dáng này
            </KittyButton>
            <KittyButton
              variant="neutral"
              size="sm"
              rightIcon={<NextPageIcon className="size-4" />}
              onClick={() => handleStep(1)}
            >
              Dáng sau
            </KittyButton>
          </div>
        </div>
      </KittyDialog>
    </>
  );
}
