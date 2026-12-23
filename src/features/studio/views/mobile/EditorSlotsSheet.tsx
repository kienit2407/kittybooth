"use client";

import { useState } from "react";
import { ResetSlotCropIcon } from "@/components/icons/ResetSlotCropIcon";
import { SwapSlotsIcon } from "@/components/icons/SwapSlotsIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { KittySlider } from "@/components/ui/KittySlider";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import {
  DEFAULT_SLOT_TRANSFORM,
  type SlotTransform,
} from "../../core/editor-types";
import type { StudioFrame, StudioShot } from "../../core/studio-types";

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
  onSwapSlots: (slotA: number, slotB: number) => void;
  onUpdateTransform: (slotIndex: number, patch: Partial<SlotTransform>) => void;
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
  onSwapSlots,
  onUpdateTransform,
  onResetTransform,
}: EditorSlotsSheetProps) {
  const [swapSourceSlot, setSwapSourceSlot] = useState<number | null>(null);

  const slotCount = activeFrame?.slots.length ?? 0;
  const safeSlot = Math.max(0, Math.min(selectedSlotIndex, Math.max(0, slotCount - 1)));
  const currentTransform = slotTransforms[safeSlot] ?? DEFAULT_SLOT_TRANSFORM;
  const assignedShotId = slotAssignments[safeSlot];
  const shotMap = new Map(shots.map((s) => [s.id, s]));
  const extraCount = Math.max(0, shots.length - slotCount);

  const handleSlotTap = (idx: number) => {
    if (swapSourceSlot !== null) {
      if (swapSourceSlot !== idx) {
        onSwapSlots(swapSourceSlot, idx);
        kittyToast.success({
          id: "slot-swapped",
          title: `Đã hoán đổi Ô ${swapSourceSlot + 1} và Ô ${idx + 1}`,
        });
      }
      setSwapSourceSlot(null);
      return;
    }
    onSelectSlot(idx);
  };

  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      open={open}
      onOpenChange={(next) => {
        if (!next) setSwapSourceSlot(null);
        onOpenChange(next);
      }}
      title="Ô ảnh"
      description="Chọn ô để thay ảnh chụp hoặc đổi chỗ."
    >
      <div className="space-y-4">
        {/* Frame Slots Selector + Swap Mode */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[var(--kb-ink-deep)]">
              {swapSourceSlot !== null
                ? `Chạm ô muốn đổi với ô ${swapSourceSlot + 1}`
                : `Các ô trong khung (${slotCount} ô)`}
            </span>
            {slotCount >= 2 && (
              <KittyButton
                variant={swapSourceSlot !== null ? "butter" : "neutral"}
                size="sm"
                leftIcon={<SwapSlotsIcon className="h-3.5 w-3.5" />}
                onClick={() =>
                  setSwapSourceSlot((prev) => (prev === null ? safeSlot : null))
                }
              >
                {swapSourceSlot !== null ? "Hủy hoán đổi" : "Hoán đổi ô"}
              </KittyButton>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {Array.from({ length: slotCount }, (_, idx) => {
              const sid = slotAssignments[idx];
              const shot = sid ? shotMap.get(sid) : undefined;
              const isSelected = safeSlot === idx;
              const isSwapOrigin = swapSourceSlot === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSlotTap(idx)}
                  className={cn(
                    "relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[var(--kb-radius-control)] border-2 bg-[var(--kb-paper)] transition-colors",
                    isSwapOrigin
                      ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                      : isSelected
                        ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                        : "border-[var(--kb-ink-line)]",
                  )}
                >
                  {shot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shot.objectUrl}
                      alt={`Ảnh đang gán cho ô ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-black text-[var(--kb-ink-muted)]">
                      Trống
                    </span>
                  )}
                  <span className="kb-tabular absolute bottom-0.5 left-0.5 rounded bg-[var(--kb-ink-deep)]/75 px-1.5 py-0.5 text-[9.5px] font-black text-[var(--kb-surface-card)]">
                    Ô {idx + 1}
                  </span>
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
          <div className="grid grid-cols-4 gap-2">
            {shots.map((shot, idx) => {
              const isAssignedHere = assignedShotId === shot.id;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => onAssignShot(safeSlot, shot.id)}
                  className={cn(
                    "relative aspect-square cursor-pointer overflow-hidden rounded-[var(--kb-radius-control)] border-2 transition-transform active:scale-95",
                    isAssignedHere
                      ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line)]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={shot.objectUrl}
                    alt={`Tấm ảnh ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="kb-tabular absolute top-1 left-1 rounded bg-[var(--kb-ink-deep)]/70 px-1 text-[9px] font-black text-[var(--kb-surface-card)]">
                    #{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Zoom & Pan Reset Controls for Selected Slot */}
        <div className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3">
          <KittySlider
            label={`Phóng to ô ${safeSlot + 1}`}
            min={100}
            max={260}
            step={5}
            value={Math.round(currentTransform.zoom * 100)}
            tone="strawberry"
            onValueChange={(val) =>
              onUpdateTransform(safeSlot, { zoom: val / 100 })
            }
          />

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
              Kéo ảnh trên khung để căn lại.
            </p>
            <KittyButton
              variant="ghost"
              size="sm"
              leftIcon={<ResetSlotCropIcon className="h-3.5 w-3.5" />}
              onClick={() => onResetTransform(safeSlot)}
            >
              Đặt lại
            </KittyButton>
          </div>
        </div>
      </div>
    </KittySheet>
  );
}
