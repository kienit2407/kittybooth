"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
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
  const [openMenuSlot, setOpenMenuSlot] = useState<number | null>(null);

  const shotBySlot = new Map(shots.map((shot) => [shot.slotIndex, shot]));
  const maxExistingSlot = shots.reduce((max, s) => Math.max(max, s.slotIndex), -1);
  const visibleSlotCount = Math.max(targetShotCount, maxExistingSlot + 1);
  const slotIndices = Array.from({ length: visibleSlotCount }, (_, i) => i);

  return (
    <div className="mb-2.5 flex items-center gap-2">
      <div className="flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-2 overflow-x-auto p-1">
        {slotIndices.map((index) => {
          const shot = shotBySlot.get(index);
          const isTarget = activeSlotIndex === index;
          const isRetake = retakeSlotIndex === index;
          const isMenuOpen = openMenuSlot === index && Boolean(shot);

          return (
            <div
              key={index}
              className={cn(
                "relative h-14 w-14 shrink-0 snap-center overflow-hidden rounded-[var(--kb-radius-control)] border-2 transition-all",
                isMenuOpen
                  ? "border-[var(--kb-strawberry-deep)] ring-2 ring-[var(--kb-strawberry)]"
                  : isRetake
                    ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                    : isTarget
                      ? "border-[var(--kb-strawberry)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)]",
              )}
            >
              {shot ? (
                <Popover.Root
                  open={isMenuOpen}
                  onOpenChange={(next) => setOpenMenuSlot(next ? index : null)}
                >
                  <Popover.Trigger asChild>
                    <button
                      type="button"
                      aria-label={`Mở menu thao tác ảnh ô ${index + 1}`}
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
                  </Popover.Trigger>

                  <Popover.Portal>
                    <Popover.Content
                      side="top"
                      align="center"
                      sideOffset={10}
                      collisionPadding={12}
                      className="z-[var(--z-popover)] w-[176px] animate-[kb-modal-card-in_160ms_var(--kb-ease-snappy)] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1.5 shadow-[0_18px_36px_-18px_rgba(47,38,35,0.34),0_2px_0_rgba(47,38,35,0.06)] outline-none"
                    >
                      <p className="kb-tabular px-2.5 pt-1 pb-1.5 text-[11px] font-black text-[var(--kb-ink-soft)]">
                        Ảnh ô #{index + 1}
                      </p>
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectRetakeSlot(index);
                            setOpenMenuSlot(null);
                          }}
                          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-98"
                        >
                          <RetakeShotIcon className="size-4 shrink-0" />
                          <span>Chụp lại ô này</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuSlot(null);
                            onTriggerUpload(index);
                          }}
                          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-paper-grid)] active:scale-98"
                        >
                          <UploadSlotPhotoIcon className="size-4 shrink-0" />
                          <span>Đổi ảnh từ máy</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteShot(shot.id);
                            setOpenMenuSlot(null);
                          }}
                          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-control)] px-2.5 text-left text-xs font-extrabold text-[var(--kb-danger)] transition-colors hover:bg-[var(--kb-danger-soft)] active:scale-98"
                        >
                          <DeleteShotIcon className="size-4 shrink-0" />
                          <span>Xóa ảnh này</span>
                        </button>
                      </div>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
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
  );
}
