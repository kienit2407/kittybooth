"use client";

import { PhotoSlotBadge } from "@/features/studio/components/PhotoSlotBadge";
import { ResetSlotCropIcon } from "@/components/icons/ResetSlotCropIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import {
  DEFAULT_SLOT_TRANSFORM,
  type SlotTransform,
} from "../../core/editor-types";
import {
  getShotPreviewUrl,
  type StudioFrame,
  type StudioShot,
} from "../../core/studio-types";

interface EditorSlotsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  slotAssignments: Readonly<Record<number, string>>;
  slotTransforms: Readonly<Record<number, SlotTransform>>;
  selectedSlotIndex: number;
  onSelectSlot: (slotIndex: number) => void;
  onAssignShot: (slotIndex: number, shotId: string) => void;
  onSwapSlots?: (slotA: number, slotB: number) => void;
  onUpdateTransform?: (slotIndex: number, patch: Partial<SlotTransform>) => void;
  onResetTransform: (slotIndex: number) => void;
}

export function EditorSlotsSheet({
  open,
  onOpenChange,
  activeFrame,
  shots,
  slotAssignments,
  slotTransforms,
  selectedSlotIndex,
  onSelectSlot,
  onAssignShot,
  onResetTransform,
}: EditorSlotsSheetProps) {
  const slotCount = activeFrame?.slots.length ?? 0;
  const safeSlot = Math.max(0, Math.min(selectedSlotIndex, Math.max(0, slotCount - 1)));
  const currentTransform = slotTransforms[safeSlot] ?? DEFAULT_SLOT_TRANSFORM;
  const assignedShotId = slotAssignments[safeSlot];
  const shotMap = new Map(shots.map((s) => [s.id, s]));
  const extraCount = Math.max(0, shots.length - slotCount);

  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      allowPreviewInteraction
      open={open}
      onOpenChange={onOpenChange}
      title="Ô ảnh"
      description="Chọn ô rồi chạm ảnh bên dưới để thay."
    >
      <div className="space-y-4">
        {/* Frame Slots Selector */}
        <div className="space-y-2">
          <span className="text-xs font-black text-[var(--kb-ink-deep)]">
            Các ô trong khung ({slotCount} ô)
          </span>

          <div className="flex items-center gap-2 overflow-x-auto px-1.5 pt-4 pb-1">
            {Array.from({ length: slotCount }, (_, idx) => {
              const sid = slotAssignments[idx];
              const shot = sid ? shotMap.get(sid) : undefined;
              const isSelected = safeSlot === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSlot(idx)}
                  className={cn(
                    "relative h-16 w-16 shrink-0 cursor-pointer rounded-[var(--kb-radius-control)] border-2 bg-[var(--kb-paper)] transition-colors",
                    isSelected
                      ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line)]",
                  )}
                >
                  {shot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getShotPreviewUrl(shot)}
                      alt={`Ảnh đang gán cho ô ${idx + 1}`}
                      className="h-full w-full rounded-[calc(var(--kb-radius-control)-2px)] object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-black text-[var(--kb-ink-muted)]">
                      Trống
                    </span>
                  )}
                  <PhotoSlotBadge index={idx} active={isSelected} className="absolute -top-3 -right-1 z-10" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Captured Shots Picker (including extra shots 6-8) */}
        <div className="space-y-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Đang có {shots.length} ảnh chụp — chạm ảnh để thay vào Ô {safeSlot + 1}
            </p>
            {extraCount > 0 && (
              <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)]">
                Dư {extraCount} tấm
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-x-2 gap-y-5 pt-3 pr-1">
            {shots.map((shot, idx) => {
              const isAssignedHere = assignedShotId === shot.id;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => onAssignShot(safeSlot, shot.id)}
                  className={cn(
                    "relative aspect-square cursor-pointer rounded-[var(--kb-radius-control)] border-2 transition-transform active:scale-95",
                    isAssignedHere
                      ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line)]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getShotPreviewUrl(shot)}
                    alt={`Tấm ảnh ${idx + 1}`}
                    className="h-full w-full rounded-[calc(var(--kb-radius-control)-2px)] object-cover"
                  />
                  <PhotoSlotBadge index={idx} uploaded={shot.source === "upload"} active={isAssignedHere} className="absolute -top-3 -right-1 z-10" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Touch Gesture Hint & Reset for Selected Slot on Mobile */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3">
          <div className="min-w-0">
            <p className="kb-tabular text-xs font-black text-[var(--kb-ink-deep)]">
              Ô {safeSlot + 1} · Phóng to {Math.round(currentTransform.zoom * 100)}% · Xoay{" "}
              {currentTransform.rotation > 0
                ? `+${Math.round(currentTransform.rotation)}°`
                : `${Math.round(currentTransform.rotation)}°`}
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
              Dùng 1 ngón kéo căn góc, 2 ngón chụm phóng to & xoay trực tiếp trên ảnh.
            </p>
          </div>
          <KittyButton
            variant="neutral"
            size="sm"
            className="shrink-0"
            leftIcon={<ResetSlotCropIcon className="h-3.5 w-3.5" />}
            onClick={() => onResetTransform(safeSlot)}
          >
            Đặt lại
          </KittyButton>
        </div>
      </div>
    </KittySheet>
  );
}
