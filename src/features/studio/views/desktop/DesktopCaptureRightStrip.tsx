"use client";

import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { RetakeShotIcon } from "@/components/icons/RetakeShotIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import type { RecordedVideoClip, StudioShot } from "../../core/studio-types";

interface DesktopCaptureRightStripProps {
  shots: readonly StudioShot[];
  targetShotCount: number;
  activeSlotIndex: number;
  retakeSlotIndex: number | null;
  recordedClip: RecordedVideoClip | null;
  onTriggerUpload: (slotIndex?: number) => void;
  onSelectRetakeSlot: (slotIndex: number) => void;
  onDeleteShot: (shotId: string) => void;
  onDownloadClip: () => void;
  onProceedEditor: () => void;
}

export function DesktopCaptureRightStrip({
  shots,
  targetShotCount,
  activeSlotIndex,
  retakeSlotIndex,
  recordedClip,
  onTriggerUpload,
  onSelectRetakeSlot,
  onDeleteShot,
  onDownloadClip,
  onProceedEditor,
}: DesktopCaptureRightStripProps) {
  const shotBySlot = new Map(shots.map((s) => [s.slotIndex, s]));

  return (
    <aside className="flex h-full w-[300px] shrink-0 flex-col border-l border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-black tracking-wider text-[var(--kb-ink-soft)] uppercase">
            Khay ảnh đã chụp
          </p>
          <p className="kb-tabular mt-0.5 text-sm font-black text-[var(--kb-ink-deep)]">
            {shots.length} / {targetShotCount} ô ảnh
          </p>
        </div>

        <KittyButton
          variant="butter"
          size="sm"
          leftIcon={<UploadSlotPhotoIcon className="h-4 w-4" />}
          onClick={() => onTriggerUpload()}
        >
          Tải ảnh
        </KittyButton>
      </div>

      <p className="mt-1.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
        Mix Mode: bấm vào ô trống để tải ảnh từ máy, hoặc chụp trực tiếp bằng camera.
      </p>

      <div className="kb-scroll-contain mt-3 grid min-h-0 flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto pr-1">
        {Array.from({ length: targetShotCount }).map((_, idx) => {
          const shot = shotBySlot.get(idx);
          const isCurrentTarget = idx === activeSlotIndex;
          const isRetake = idx === retakeSlotIndex;

          if (!shot) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onTriggerUpload(idx)}
                className={cn(
                  "flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-tile)] border-2 border-dashed p-2 text-center transition-colors",
                  isCurrentTarget
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 text-[var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] hover:bg-[var(--kb-paper-grid)]",
                )}
              >
                <UploadSlotPhotoIcon className="h-4 w-4" />
                <span className="kb-tabular text-[11px] font-black">Ô #{idx + 1}</span>
                <span className="text-[10px] font-bold">
                  {isCurrentTarget ? "Ô kế tiếp" : "+ Tải ảnh"}
                </span>
              </button>
            );
          }

          return (
            <div
              key={shot.id}
              className={cn(
                "group relative aspect-[4/3] overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-paper-deep)]",
                isRetake
                  ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                  : "border-[var(--kb-ink-line)]",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.objectUrl}
                alt={`Ảnh ô ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="kb-tabular absolute top-1.5 left-1.5 rounded bg-[var(--kb-ink-deep)]/75 px-1.5 py-0.5 text-[10px] font-black text-[var(--kb-surface-card)]">
                #{idx + 1} • {shot.source === "upload" ? "Tải" : "Cam"}
              </span>

              <div className="absolute right-1 bottom-1 flex gap-1">
                <button
                  type="button"
                  aria-label={`Chụp lại ô ${idx + 1}`}
                  onClick={() => onSelectRetakeSlot(idx)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-surface-card)]/95 text-[var(--kb-ink-deep)] shadow-sm hover:bg-[var(--kb-butter)]"
                >
                  <RetakeShotIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Xóa ảnh ô ${idx + 1}`}
                  onClick={() => onDeleteShot(shot.id)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-surface-card)]/95 text-[var(--kb-danger)] shadow-sm hover:bg-[var(--kb-danger-soft)]"
                >
                  <DeleteShotIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 space-y-2 border-t border-[var(--kb-ink-line)] pt-3">
        {recordedClip && (
          <KittyButton
            variant="neutral"
            size="sm"
            className="w-full"
            leftIcon={<DownloadClipIcon className="h-4 w-4" />}
            onClick={onDownloadClip}
          >
            Tải video BTS ({recordedClip.extension.toUpperCase()})
          </KittyButton>
        )}

        <KittyButton
          variant="primary"
          size="lg"
          className="w-full"
          disabled={shots.length === 0}
          rightIcon={<ProceedEditorIcon className="h-4 w-4" />}
          onClick={onProceedEditor}
        >
          Chỉnh sửa ({shots.length}/{targetShotCount})
        </KittyButton>
      </div>
    </aside>
  );
}
