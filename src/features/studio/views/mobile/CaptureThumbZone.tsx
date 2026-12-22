"use client";

import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { FramePickerIcon } from "@/components/icons/FramePickerIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { RetakeShotIcon } from "@/components/icons/RetakeShotIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import {
  getLayoutPreset,
  type CaptureFlowMode,
  type CaptureLayoutPresetId,
  type RecordedVideoClip,
  type StudioFrame,
  type StudioShot,
} from "../../core/studio-types";
import { cn } from "@/lib/utils";

interface CaptureThumbZoneProps {
  flowMode: CaptureFlowMode;
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  targetShotCount: number;
  activeSlotIndex: number;
  retakeSlotIndex: number | null;
  cameraReady: boolean;
  isCapturing: boolean;
  countdown: number | null;
  recordedClip: RecordedVideoClip | null;
  onShutterPress: () => void;
  onCancelCountdown: () => void;
  onSelectRetakeSlot: (slotIndex: number) => void;
  onDeleteShot: (shotId: string) => void;
  onTriggerUpload: (slotIndex?: number) => void;
  onOpenModeSheet: () => void;
  onProceedEditor: () => void;
  onDownloadClip: () => void;
}

export function CaptureThumbZone({
  flowMode,
  layoutPreset,
  shootExtra,
  activeFrame,
  shots,
  targetShotCount,
  activeSlotIndex,
  retakeSlotIndex,
  cameraReady,
  isCapturing,
  countdown,
  recordedClip,
  onShutterPress,
  onCancelCountdown,
  onSelectRetakeSlot,
  onDeleteShot,
  onTriggerUpload,
  onOpenModeSheet,
  onProceedEditor,
  onDownloadClip,
}: CaptureThumbZoneProps) {
  const shotBySlot = new Map(shots.map((shot) => [shot.slotIndex, shot]));
  const preset = getLayoutPreset(layoutPreset);
  const maxExistingSlot = shots.reduce((max, s) => Math.max(max, s.slotIndex), -1);
  const visibleSlotCount = Math.max(targetShotCount, maxExistingSlot + 1);
  const slotIndices = Array.from({ length: visibleSlotCount }, (_, i) => i);

  return (
    <section
      aria-label="Vùng chụp và dải ảnh"
      className="z-[var(--z-sticky)] shrink-0 border-t border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-3 pt-2.5"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      {/* Mix Mode Horizontal Shot Strip */}
      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1">
          {slotIndices.map((index) => {
            const shot = shotBySlot.get(index);
            const isTarget = activeSlotIndex === index;
            const isRetake = retakeSlotIndex === index;

            return (
              <div
                key={index}
                className={cn(
                  "relative h-14 w-14 shrink-0 snap-center overflow-hidden rounded-[var(--kb-radius-control)] border-2 transition-all",
                  isRetake
                    ? "border-[var(--kb-butter-deep)] ring-2 ring-[var(--kb-butter)]"
                    : isTarget
                      ? "border-[var(--kb-strawberry)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)]",
                )}
              >
                {shot ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.objectUrl}
                      alt={`Ảnh ô ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-0.5 left-0.5 rounded-[4px] bg-[var(--kb-ink-deep)]/70 px-1 text-[8.5px] font-extrabold text-[var(--kb-surface-card)]">
                      {shot.source === "upload" ? "Tải" : `#${index + 1}`}
                    </span>
                    <button
                      type="button"
                      aria-label={`Chụp lại ô ${index + 1}`}
                      onClick={() => onSelectRetakeSlot(index)}
                      className="absolute top-0.5 left-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[var(--kb-surface-card)]/90 text-[var(--kb-ink-deep)] shadow-xs"
                    >
                      <RetakeShotIcon className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa ảnh ô ${index + 1}`}
                      onClick={() => onDeleteShot(shot.id)}
                      className="absolute top-0.5 right-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[var(--kb-danger)]/92 text-[var(--kb-strawberry-fg)] shadow-xs"
                    >
                      <DeleteShotIcon className="h-3 w-3" />
                    </button>
                  </>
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

        {/* Dedicated Mix Mode '+' Upload Trigger */}
        <button
          type="button"
          onClick={() => onTriggerUpload()}
          className="flex h-14 w-14 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border-2 border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/55 text-[var(--kb-strawberry-deep)] transition-transform active:scale-95"
        >
          <UploadSlotPhotoIcon className="h-5 w-5" />
          <span className="text-[9.5px] font-black">Tải ảnh</span>
        </button>
      </div>

      {/* Primary Thumb-Zone Control Row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left: Layout / Shoot Extra (Flow A) or Frame Picker (Flow B) */}
        <div className="flex min-w-0 items-center justify-start">
          <button
            type="button"
            onClick={onOpenModeSheet}
            className="flex min-h-12 max-w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-1.5 text-left shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]">
              {flowMode === "frame-first" ? (
                <FramePickerIcon className="h-4 w-4" />
              ) : (
                <LayoutModeIcon className="h-4 w-4" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                {flowMode === "frame-first" ? "Đổi khung" : preset.id}
              </span>
              <span className="block truncate text-[10px] font-bold text-[var(--kb-ink-soft)]">
                {flowMode === "frame-first"
                  ? activeFrame?.name || "Chọn khung"
                  : shootExtra
                    ? `Chụp dư ${targetShotCount} tấm`
                    : `${targetShotCount} tấm`}
              </span>
            </span>
          </button>
        </div>

        {/* Center: Signature 3D Bottom-Lip KittyBooth Shutter */}
        <div className="flex flex-col items-center">
          {countdown !== null ? (
            <button
              type="button"
              onClick={onCancelCountdown}
              className="flex h-[66px] w-[66px] cursor-pointer items-center justify-center rounded-full border-4 border-[var(--kb-danger-soft)] bg-[var(--kb-danger)] text-xs font-black text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)] active:translate-y-[3px]"
            >
              Hủy
            </button>
          ) : (
            <button
              type="button"
              disabled={isCapturing}
              aria-label={
                cameraReady
                  ? retakeSlotIndex !== null
                    ? `Chụp lại ô ${retakeSlotIndex + 1}`
                    : `Chụp ảnh ô ${activeSlotIndex + 1}`
                  : "Mở camera để chụp"
              }
              onClick={onShutterPress}
              className="flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-1.5 shadow-[0_4px_0_var(--kb-ink-line-strong)] transition-transform active:translate-y-[3px] disabled:opacity-60"
            >
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[11px] font-black text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]">
                {retakeSlotIndex !== null ? `#${retakeSlotIndex + 1}` : "CHỤP"}
              </span>
            </button>
          )}
        </div>

        {/* Right: Proceed to Editor (Phase 5) + Optional BTS Clip Download */}
        <div className="flex min-w-0 items-center justify-end gap-1.5">
          {recordedClip && (
            <button
              type="button"
              onClick={onDownloadClip}
              aria-label="Tải video hậu trường vừa quay"
              className="flex h-12 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-mint-deep)] bg-[var(--kb-mint-soft)] text-[var(--kb-mint-deep)] shadow-[0_2px_0_var(--kb-mint-deep)] active:translate-y-[2px]"
            >
              <DownloadClipIcon className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            disabled={shots.length === 0}
            onClick={onProceedEditor}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-tile)] px-3.5 text-xs font-black transition-all active:translate-y-[2px]",
              shots.length > 0
                ? "bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-butter)]"
                : "cursor-not-allowed border border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)] text-[var(--kb-ink-muted)]",
            )}
          >
            <span className="kb-tabular">
              Sửa ({shots.length}/{targetShotCount})
            </span>
            <ProceedEditorIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
