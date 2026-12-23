"use client";

import { useState } from "react";
import { ResetSlotCropIcon } from "@/components/icons/ResetSlotCropIcon";
import { SwapSlotsIcon } from "@/components/icons/SwapSlotsIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySlider } from "@/components/ui/KittySlider";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import {
  DEFAULT_SLOT_TRANSFORM,
  type SlotTransform,
} from "../../core/editor-types";
import type { StudioFrame, StudioShot } from "../../core/studio-types";

interface DesktopSlotsPanelProps {
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  slotAssignments: Readonly<Record<number, string>>;
  slotTransforms: Readonly<Record<number, SlotTransform>>;
  selectedSlotIndex: number;
  onSelectSlot: (idx: number) => void;
  onAssignShot: (slotIndex: number, shotId: string) => void;
  onSwapSlots: (a: number, b: number) => void;
  onUpdateTransform: (slotIndex: number, patch: Partial<SlotTransform>) => void;
  onResetTransform: (slotIndex: number) => void;
}

export function DesktopSlotsPanel({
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
}: DesktopSlotsPanelProps) {
  const [swapSourceSlot, setSwapSourceSlot] = useState<number | null>(null);
  const slotCount = activeFrame?.slots.length ?? 0;

  if (slotCount === 0) {
    return (
      <div className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
        Hãy chọn một khung ảnh ở tab <strong>Khung</strong> để căn chỉnh các ô ảnh.
      </div>
    );
  }

  const safeSlot = Math.max(0, Math.min(selectedSlotIndex, slotCount - 1));
  const currentTransform = slotTransforms[safeSlot] ?? DEFAULT_SLOT_TRANSFORM;
  const shotMap = new Map(shots.map((s) => [s.id, s]));
  const extraCount = Math.max(0, shots.length - slotCount);

  const handleSlotClick = (idx: number) => {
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
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            {swapSourceSlot !== null
              ? `Chọn ô muốn đổi với Ô ${swapSourceSlot + 1}`
              : `Các ô trong khung (${slotCount} ô)`}
          </p>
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

        <div className={cn("grid gap-2", slotCount > 4 ? "grid-cols-3" : "grid-cols-4")}>
          {Array.from({ length: slotCount }, (_, idx) => {
            const sid = slotAssignments[idx];
            const shot = sid ? shotMap.get(sid) : undefined;
            const isSelected = safeSlot === idx;
            const isSwapOrigin = swapSourceSlot === idx;

            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSlotClick(idx)}
                className={cn(
                  "relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[var(--kb-radius-control)] border-2 bg-[var(--kb-paper)] transition-all",
                  isSwapOrigin
                    ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                    : isSelected
                      ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
                )}
              >
                {shot ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shot.objectUrl}
                    alt={`Ảnh trong Ô ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-[11px] font-black text-[var(--kb-ink-muted)]">
                    Trống
                  </span>
                )}
                <span className="kb-tabular absolute bottom-1 left-1 rounded-[var(--kb-radius-sm)] bg-[var(--kb-ink-deep)]/80 px-1.5 py-0.5 text-[10px] font-black text-[var(--kb-surface-card)]">
                  Ô {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Đang có {shots.length} ảnh chụp — bấm ảnh để thay vào Ô {safeSlot + 1}
          </p>
          {extraCount > 0 && (
            <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)]">
              Dư {extraCount} tấm
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {shots.map((shot, idx) => {
            const assignedHere = slotAssignments[safeSlot] === shot.id;
            return (
              <button
                key={shot.id}
                type="button"
                aria-pressed={assignedHere}
                onClick={() => onAssignShot(safeSlot, shot.id)}
                className={cn(
                  "relative aspect-square cursor-pointer overflow-hidden rounded-[var(--kb-radius-control)] border-2 transition-transform active:scale-95",
                  assignedHere
                    ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                    : "border-[var(--kb-ink-line)] hover:border-[var(--kb-strawberry)]",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.objectUrl}
                  alt={`Ảnh chụp #${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="kb-tabular absolute top-1 left-1 rounded-[var(--kb-radius-sm)] bg-[var(--kb-ink-deep)]/75 px-1.5 py-0.5 text-[10px] font-black text-[var(--kb-surface-card)]">
                  #{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <KittySlider
          label={`Phóng to Ô ${safeSlot + 1}`}
          min={100}
          max={260}
          step={5}
          unit="%"
          value={Math.round(currentTransform.zoom * 100)}
          onValueChange={(v) => onUpdateTransform(safeSlot, { zoom: v / 100 })}
        />

        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
            Kéo trực tiếp trên ảnh để căn góc.
          </p>
          <KittyButton
            variant="neutral"
            size="sm"
            leftIcon={<ResetSlotCropIcon className="h-4 w-4" />}
            onClick={() => onResetTransform(safeSlot)}
          >
            Căn mặc định
          </KittyButton>
        </div>
      </div>
    </div>
  );
}
