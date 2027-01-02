"use client";

import { ClearCapturePhotosButton } from "@/features/studio/components/ClearCapturePhotosButton";
import { PhotoSlotBadge } from "@/features/studio/components/PhotoSlotBadge";
import { useRef, useState } from "react";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import { getShotPreviewUrl, type StudioShot } from "../../core/studio-types";
import { MobileShotSlotMenu } from "./MobileShotSlotMenu";

interface MobileShotsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shots: readonly StudioShot[];
  targetShotCount: number;
  activeSlotIndex: number;
  retakeSlotIndex: number | null;
  sequenceRunning: boolean;
  onSelectRetakeSlot: (slotIndex: number) => void;
  onDeleteShot: (shotId: string) => void;
  onTriggerUpload: (slotIndex?: number) => void;
  onSwapShotSlots: (slotA: number, slotB: number) => void;
  onProceedEditor: () => void;
}

interface ActivePointerDrag {
  readonly pointerId: number;
  readonly fromSlot: number;
  readonly startX: number;
  readonly startY: number;
  readonly x: number;
  readonly y: number;
  readonly active: boolean;
  readonly previewUrl: string;
}

const DRAG_ACTIVATION_PX = 8;

function findSlotIndexAtPoint(clientX: number, clientY: number): number | null {
  if (typeof document === "undefined") return null;
  const el = document.elementFromPoint(clientX, clientY);
  const slotHost = el?.closest?.("[data-shot-slot]") as HTMLElement | null;
  if (!slotHost) return null;
  const parsed = Number(slotHost.dataset.shotSlot);
  return Number.isInteger(parsed) ? parsed : null;
}

export function MobileShotsSheet({
  open,
  onOpenChange,
  shots,
  targetShotCount,
  activeSlotIndex,
  retakeSlotIndex,
  sequenceRunning,
  onSelectRetakeSlot,
  onDeleteShot,
  onTriggerUpload,
  onSwapShotSlots,
  onProceedEditor,
}: MobileShotsSheetProps) {
  const [dragState, setDragState] = useState<ActivePointerDrag | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const dragRef = useRef<ActivePointerDrag | null>(null);

  const shotBySlot = new Map(shots.map((s) => [s.slotIndex, s]));
  const maxExistingSlot = shots.reduce(
    (max, s) => Math.max(max, s.slotIndex),
    -1,
  );
  const visibleCount = Math.max(targetShotCount, maxExistingSlot + 1);
  const slotIndices = Array.from({ length: visibleCount }, (_, i) => i);
  const filledInTarget = shots.filter(
    (s) => s.slotIndex < targetShotCount,
  ).length;
  const remainingSlots = Math.max(0, targetShotCount - filledInTarget);

  const resetDrag = () => {
    dragRef.current = null;
    setDragState(null);
    setHoverSlot(null);
  };

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    slotIndex: number,
    shot: StudioShot,
  ) => {
    if (sequenceRunning || e.button > 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const initial: ActivePointerDrag = {
      pointerId: e.pointerId,
      fromSlot: slotIndex,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      active: false,
      previewUrl: getShotPreviewUrl(shot),
    };
    dragRef.current = initial;
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const curr = dragRef.current;
    if (!curr || curr.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const moved = Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY);
    const active = curr.active || moved >= DRAG_ACTIVATION_PX;
    const next: ActivePointerDrag = {
      ...curr,
      x: e.clientX,
      y: e.clientY,
      active,
    };
    dragRef.current = next;

    if (active) {
      setDragState(next);
      const target = findSlotIndexAtPoint(e.clientX, e.clientY);
      setHoverSlot(target !== null && target !== curr.fromSlot ? target : null);
    }
  };

  const handleCardPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const curr = dragRef.current;
    if (!curr || curr.pointerId !== e.pointerId) return;
    e.stopPropagation();

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (curr.active) {
      const target = findSlotIndexAtPoint(e.clientX, e.clientY);
      if (target !== null && target !== curr.fromSlot) {
        onSwapShotSlots(curr.fromSlot, target);
      }
    }
    resetDrag();
  };

  return (
    <KittySheet
      open={open}
      onOpenChange={(next) => {
        if (!next) resetDrag();
        onOpenChange(next);
      }}
      title={`Dải ảnh của bạn (${shots.length}/${targetShotCount})`}
      description="Giữ và kéo thẻ ảnh sang ô khác để đổi vị trí, hoặc bấm ⋯ để tùy chọn."
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
        <KittyButton
          variant="primary"
          size="md"
          className="min-w-0 flex-1 px-2 text-xs"
          disabled={sequenceRunning || remainingSlots === 0}
          leftIcon={<UploadSlotPhotoIcon className="size-5" />}
          onClick={() => onTriggerUpload()}
        >
          {remainingSlots > 0
            ? `Tải ảnh từ thư viện (chọn tối đa ${remainingSlots} ảnh)`
            : "Đã đủ ảnh — kéo để đổi ô hoặc bấm ⋯"}
        </KittyButton>
        <ClearCapturePhotosButton nested disabled={sequenceRunning} />
        </div>

        <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 pt-3">
          {slotIndices.map((index) => {
            const shot = shotBySlot.get(index);
            const isTarget = activeSlotIndex === index;
            const isRetake = retakeSlotIndex === index;
            const isDraggingSource =
              Boolean(dragState?.active) && dragState?.fromSlot === index;
            const isDropOver =
              Boolean(dragState?.active) && hoverSlot === index;

            return (
              <div
                key={index}
                data-shot-slot={index}
                data-vaul-no-drag={shot ? "" : undefined}
                onPointerDown={
                  shot
                    ? (e) => handleCardPointerDown(e, index, shot)
                    : undefined
                }
                onPointerMove={shot ? handleCardPointerMove : undefined}
                onPointerUp={shot ? handleCardPointerEnd : undefined}
                onPointerCancel={shot ? handleCardPointerEnd : undefined}
                className={cn(
                  "relative rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper)] p-1.5 transition-all select-none",
                  shot && "touch-none cursor-grab active:cursor-grabbing",
                  isDraggingSource && "scale-95 opacity-45",
                  isDropOver
                    ? "scale-[1.02] border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/55 ring-2 ring-[var(--kb-strawberry)]"
                    : isRetake
                      ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                      : isTarget
                        ? "border-[var(--kb-strawberry)]"
                        : "border-[var(--kb-ink-line)]",
                )}
              >
                {shot && <PhotoSlotBadge index={index} uploaded={shot.source === "upload"} active={isRetake} className="absolute -top-3 -left-1 z-10" />}
                {shot ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[var(--kb-paper-grid)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getShotPreviewUrl(shot)}
                      alt={`Ảnh ô ${index + 1}`}
                      draggable={false}
                      className="pointer-events-none size-full object-cover"
                    />

                    <div className="absolute top-1.5 right-1.5 z-10">
                      <MobileShotSlotMenu
                        slotIndex={index}
                        disabled={sequenceRunning}
                        onRetake={() => {
                          onSelectRetakeSlot(index);
                          onOpenChange(false);
                        }}
                        onReplaceUpload={() => onTriggerUpload(index)}
                        onDelete={() => onDeleteShot(shot.id)}
                      />
                    </div>

                    {isDropOver && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--kb-strawberry)]/22">
                        <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2.5 py-1 text-[11px] font-black text-[var(--kb-strawberry-deep)] shadow-sm">
                          Thả để đổi ô
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={sequenceRunning}
                    onClick={() => onTriggerUpload(index)}
                    className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] transition-colors hover:border-[var(--kb-strawberry)] hover:text-[var(--kb-strawberry-deep)] active:scale-98"
                  >
                    <UploadSlotPhotoIcon className="size-5" />
                    <PhotoSlotBadge index={index} active={isTarget} />
                    <span className="text-[10px] font-bold">
                      {isDropOver ? "Thả vào ô này" : "Chạm để thêm 1 ảnh"}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {shots.length > 0 && (
          <KittyButton
            variant="butter"
            size="md"
            className="w-full"
            disabled={sequenceRunning}
            rightIcon={<ProceedEditorIcon className="size-4" />}
            onClick={() => {
              onOpenChange(false);
              onProceedEditor();
            }}
          >
            Chỉnh ảnh & Trang trí ({shots.length}/{targetShotCount})
          </KittyButton>
        )}
      </div>

      {dragState?.active && (
        <div
          aria-hidden="true"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: "translate(-50%, -55%) rotate(-3deg)",
          }}
          className="pointer-events-none fixed z-[var(--z-popover)] h-20 w-24 overflow-hidden rounded-[14px] border-2 border-[var(--kb-strawberry)] bg-[var(--kb-surface-card)] shadow-[0_18px_36px_-12px_rgba(47,38,35,0.45)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dragState.previewUrl}
            alt=""
            className="size-full object-cover"
          />
          <PhotoSlotBadge index={dragState.fromSlot} active className="absolute top-1 left-1" />
        </div>
      )}
    </KittySheet>
  );
}
