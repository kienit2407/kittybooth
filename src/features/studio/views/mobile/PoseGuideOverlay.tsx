"use client";

import { useState } from "react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { ZoomPoseIcon } from "@/components/icons/ZoomPoseIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { POSE_CATEGORY_LABELS } from "../../core/pose-catalog";
import type { PoseGuideMode } from "../../core/studio-types";
import { useStudioPoses } from "../../hooks/useStudioPoses";
import { ZoomablePoseImage } from "./ZoomablePoseImage";

interface PoseGuideOverlayProps {
  mode: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPoseId?: (id: string) => void;
  onOpenPosePicker?: () => void;
  onDismiss: () => void;
}

export function PoseGuideOverlay({
  mode,
  selectedPoseId,
  onOpenPosePicker,
  onDismiss,
}: PoseGuideOverlayProps) {
  const { items } = useStudioPoses(mode);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (mode === "off" || items.length === 0) return null;

  const foundIndex = selectedPoseId
    ? items.findIndex((item) => item.id === selectedPoseId)
    : -1;
  const activePose = items[foundIndex >= 0 ? foundIndex : 0];
  if (!activePose) return null;

  const handleChooseAnother = () => {
    setZoomOpen(false);
    onOpenPosePicker?.();
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[var(--z-sticky)]">
        {/* Compact PiP Pose Reference Card tucked cleanly in top-left corner */}
        <aside
          aria-label="Thẻ ảnh mẫu gợi ý tạo dáng"
          className="pointer-events-auto absolute top-2 left-2 w-[124px] rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/96 p-1.5 shadow-[var(--kb-shadow-soft)] backdrop-blur-xs sm:top-3 sm:left-3 sm:w-[168px]"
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
            aria-label="Phóng to ảnh mẫu tạo dáng"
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

          {onOpenPosePicker && (
            <button
              type="button"
              onClick={handleChooseAnother}
              className="mt-1.5 flex min-h-7 w-full cursor-pointer items-center justify-center gap-1 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2 text-[10.5px] font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-96"
            >
              <PoseGuideIcon className="size-3.5" />
              <span>Chọn mẫu khác</span>
            </button>
          )}
        </aside>
      </div>

      <KittyDialog
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        title="Ảnh mẫu gợi ý tạo dáng."
        description={`${POSE_CATEGORY_LABELS[activePose.category]} · Chụm 2 ngón, lăn chuột hoặc chạm đúp để phóng to`}
        className="w-[min(680px,calc(100vw-24px))]"
      >
        <div className="space-y-3.5">
          <ZoomablePoseImage
            key={activePose.id}
            src={activePose.imageUrl}
            alt={activePose.title}
          />

          <div className="flex items-center justify-end gap-2">
            {onOpenPosePicker && (
              <KittyButton
                variant="neutral"
                size="sm"
                leftIcon={<PoseGuideIcon className="size-4" />}
                onClick={handleChooseAnother}
              >
                Chọn mẫu khác
              </KittyButton>
            )}
            <KittyButton
              variant="primary"
              size="sm"
              onClick={() => setZoomOpen(false)}
            >
              Đóng
            </KittyButton>
          </div>
        </div>
      </KittyDialog>
    </>
  );
}
