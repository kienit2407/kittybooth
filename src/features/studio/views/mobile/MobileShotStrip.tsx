"use client";

import { useState } from "react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { RetakeShotIcon } from "@/components/icons/RetakeShotIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { cn } from "@/lib/utils";
import type { StudioShot } from "../../core/studio-types";

interface MobileShotStripProps {
  shots: readonly StudioShot[];
  targetShotCount: number;
  activeSlotIndex: number;
  retakeSlotIndex: number | null;
  hideUploadTrigger: boolean;
  onSelectRetakeSlot: (slotIndex: number) => void;
  onDeleteShot: (shotId: string) => void;
  onTriggerUpload: (slotIndex?: number) => void;
}

export function MobileShotStrip({
  shots,
  targetShotCount,
  activeSlotIndex,
  retakeSlotIndex,
  hideUploadTrigger,
  onSelectRetakeSlot,
  onDeleteShot,
  onTriggerUpload,
}: MobileShotStripProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const shotBySlot = new Map(shots.map((shot) => [shot.slotIndex, shot]));
  const maxExistingSlot = shots.reduce((max, s) => Math.max(max, s.slotIndex), -1);
  const visibleSlotCount = Math.max(targetShotCount, maxExistingSlot + 1);
  const slotIndices = Array.from({ length: visibleSlotCount }, (_, i) => i);
  const selectedShot =
    selectedSlot !== null ? shotBySlot.get(selectedSlot) ?? null : null;

  return (
    <>
      {selectedShot && selectedSlot !== null && (
        <div
          role="toolbar"
          aria-label={`Thao tác cho ảnh ô ${selectedSlot + 1}`}
          className="mb-2 flex items-center justify-between gap-1.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1.5 shadow-[var(--kb-shadow-soft)]"
        >
          <span className="kb-tabular pl-2 text-xs font-black text-[var(--kb-ink-deep)]">
            Ô #{selectedSlot + 1}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onSelectRetakeSlot(selectedSlot);
                setSelectedSlot(null);
              }}
              className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] active:scale-95"
            >
              <RetakeShotIcon className="h-4 w-4" />
              <span>Chụp lại</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTriggerUpload(selectedSlot);
                setSelectedSlot(null);
              }}
              className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] active:scale-95"
            >
              <UploadSlotPhotoIcon className="h-4 w-4" />
              <span>Đổi ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteShot(selectedShot.id);
                setSelectedSlot(null);
              }}
              className="flex min-h-11 cursor-pointer items-center gap-1 rounded-[var(--kb-radius-control)] border border-[var(--kb-danger-edge)] bg-[var(--kb-danger-soft)] px-3 text-xs font-extrabold text-[var(--kb-danger)] active:scale-95"
            >
              <DeleteShotIcon className="h-4 w-4" />
              <span>Xóa</span>
            </button>
            <button
              type="button"
              aria-label="Đóng thanh thao tác"
              onClick={() => setSelectedSlot(null)}
              className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] text-[var(--kb-ink-soft)]"
            >
              <CloseModalIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1">
          {slotIndices.map((index) => {
            const shot = shotBySlot.get(index);
            const isTarget = activeSlotIndex === index;
            const isRetake = retakeSlotIndex === index;
            const isSelected = selectedSlot === index && Boolean(shot);

            return (
              <div
                key={index}
                className={cn(
                  "relative h-14 w-14 shrink-0 snap-center overflow-hidden rounded-[var(--kb-radius-control)] border-2 transition-all",
                  isSelected
                    ? "border-[var(--kb-strawberry-deep)] ring-2 ring-[var(--kb-strawberry)]"
                    : isRetake
                      ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                      : isTarget
                        ? "border-[var(--kb-strawberry)]"
                        : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)]",
                )}
              >
                {shot ? (
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Chọn thao tác ảnh ô ${index + 1}`}
                    onClick={() =>
                      setSelectedSlot((cur) => (cur === index ? null : index))
                    }
                    className="relative h-full w-full cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.objectUrl}
                      alt={`Ảnh ô ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="kb-tabular absolute bottom-0.5 left-0.5 rounded-[4px] bg-[var(--kb-ink-deep)]/75 px-1 text-[9px] font-extrabold text-[var(--kb-surface-card)]">
                      {shot.source === "upload" ? "Tải" : `#${index + 1}`}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTriggerUpload(index)}
                    aria-label={`Tải ảnh vào ô ${index + 1}`}
                    className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-0.5 text-[var(--kb-ink-soft)] hover:bg-[var(--kb-paper-grid)]/60"
                  >
                    <span className="kb-tabular text-xs font-black">
                      {index + 1}
                    </span>
                    <span className="text-[8.5px] font-bold">Trống</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {!hideUploadTrigger && (
          <button
            type="button"
            onClick={() => onTriggerUpload()}
            className="flex h-14 w-14 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border-2 border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/55 text-[var(--kb-strawberry-deep)] transition-transform active:scale-95"
          >
            <UploadSlotPhotoIcon className="h-5 w-5" />
            <span className="text-[9.5px] font-black">Tải ảnh</span>
          </button>
        )}
      </div>
    </>
  );
}
