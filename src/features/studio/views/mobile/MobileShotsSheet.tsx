"use client";

import { useState } from "react";
import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { RetakeShotIcon } from "@/components/icons/RetakeShotIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import type { StudioShot } from "../../core/studio-types";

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
  const [dragFromSlot, setDragFromSlot] = useState<number | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const shotBySlot = new Map(shots.map((s) => [s.slotIndex, s]));
  const maxExistingSlot = shots.reduce((max, s) => Math.max(max, s.slotIndex), -1);
  const visibleCount = Math.max(targetShotCount, maxExistingSlot + 1);
  const slotIndices = Array.from({ length: visibleCount }, (_, i) => i);
  const filledInTarget = shots.filter((s) => s.slotIndex < targetShotCount).length;
  const remainingSlots = Math.max(0, targetShotCount - filledInTarget);

  return (
    <KittySheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setDragFromSlot(null);
          setDragOverSlot(null);
        }
        onOpenChange(next);
      }}
      title={`Dải ảnh của bạn (${shots.length}/${targetShotCount})`}
      description="Kéo thả thẻ ảnh để đổi vị trí các ô, hoặc tải thêm ảnh vào các ô trống."
    >
      <div className="space-y-4">
        <KittyButton
          variant="primary"
          size="md"
          className="w-full"
          disabled={sequenceRunning || remainingSlots === 0}
          leftIcon={<UploadSlotPhotoIcon className="size-5" />}
          onClick={() => {
            onOpenChange(false);
            onTriggerUpload();
          }}
        >
          {remainingSlots > 0
            ? `Tải ảnh từ thư viện (chọn tối đa ${remainingSlots} ảnh)`
            : "Đã đủ ảnh — chọn ô để đổi hoặc xóa"}
        </KittyButton>

        <div className="grid grid-cols-2 gap-2.5">
          {slotIndices.map((index) => {
            const shot = shotBySlot.get(index);
            const isTarget = activeSlotIndex === index;
            const isRetake = retakeSlotIndex === index;
            const isDragging = dragFromSlot === index;
            const isDropOver = dragOverSlot === index && dragFromSlot !== null && dragFromSlot !== index;

            return (
              <div
                key={index}
                draggable={Boolean(shot)}
                onDragStart={() => setDragFromSlot(index)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragFromSlot !== null && dragFromSlot !== index) {
                    setDragOverSlot(index);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverSlot === index) setDragOverSlot(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFromSlot !== null && dragFromSlot !== index) {
                    onSwapShotSlots(dragFromSlot, index);
                  }
                  setDragFromSlot(null);
                  setDragOverSlot(null);
                }}
                onDragEnd={() => {
                  setDragFromSlot(null);
                  setDragOverSlot(null);
                }}
                className={cn(
                  "overflow-hidden rounded-[var(--kb-radius-tile)] border bg-[var(--kb-paper)] p-2 transition-all",
                  shot && "cursor-grab active:cursor-grabbing",
                  isDragging && "scale-95 opacity-55",
                  isDropOver
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 ring-2 ring-[var(--kb-strawberry)]"
                    : isRetake
                      ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                      : isTarget
                        ? "border-[var(--kb-strawberry)]"
                        : "border-[var(--kb-ink-line)]",
                )}
              >
                {shot ? (
                  <div className="space-y-2">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[var(--kb-paper-grid)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={shot.objectUrl}
                        alt={`Ảnh ô ${index + 1}`}
                        draggable={false}
                        className="size-full object-cover"
                      />
                      <span className="kb-tabular absolute top-1.5 left-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/75 px-2 py-0.5 text-[10px] font-black text-[var(--kb-surface-card)]">
                        Ô #{index + 1} · Kéo để đổi
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRetakeSlot(index);
                          onOpenChange(false);
                        }}
                        className="flex min-h-9 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[10px] font-extrabold text-[var(--kb-ink-deep)] active:scale-95"
                      >
                        <RetakeShotIcon className="size-3.5" />
                        <span>Chụp lại</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenChange(false);
                          onTriggerUpload(index);
                        }}
                        className="flex min-h-9 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[10px] font-extrabold text-[var(--kb-ink-deep)] active:scale-95"
                      >
                        <UploadSlotPhotoIcon className="size-3.5" />
                        <span>Đổi ảnh</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteShot(shot.id)}
                        className="flex min-h-9 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-[var(--kb-danger-line)] bg-[var(--kb-danger-soft)] text-[10px] font-extrabold text-[var(--kb-danger)] active:scale-95"
                      >
                        <DeleteShotIcon className="size-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={sequenceRunning}
                    onClick={() => {
                      onOpenChange(false);
                      onTriggerUpload(index);
                    }}
                    className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-soft)] transition-colors hover:border-[var(--kb-strawberry)] hover:text-[var(--kb-strawberry-deep)] active:scale-98"
                  >
                    <UploadSlotPhotoIcon className="size-5" />
                    <span className="kb-tabular text-xs font-black">Ô #{index + 1}</span>
                    <span className="text-[10px] font-bold">Chạm để thêm 1 ảnh</span>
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
    </KittySheet>
  );
}
