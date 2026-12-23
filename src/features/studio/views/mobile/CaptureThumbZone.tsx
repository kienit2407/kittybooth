"use client";

import { AutoSequenceIcon } from "@/components/icons/AutoSequenceIcon";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { FramePickerIcon } from "@/components/icons/FramePickerIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { ShutterStopIcon } from "@/components/icons/ShutterStopIcon";
import { cn } from "@/lib/utils";
import {
  getLayoutPreset,
  type CaptureFlowMode,
  type CaptureLayoutPresetId,
  type RecordedVideoClip,
  type StudioFrame,
  type StudioShot,
} from "../../core/studio-types";
import { MobileShotStrip } from "./MobileShotStrip";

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
  autoSequence: boolean;
  sequenceRunning: boolean;
  fillLightActive: boolean;
  recordedClip: RecordedVideoClip | null;
  onToggleAutoSequence: () => void;
  onShutterPress: () => void;
  onCancelSequence: () => void;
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
  autoSequence,
  sequenceRunning,
  fillLightActive,
  recordedClip,
  onToggleAutoSequence,
  onShutterPress,
  onCancelSequence,
  onSelectRetakeSlot,
  onDeleteShot,
  onTriggerUpload,
  onOpenModeSheet,
  onProceedEditor,
  onDownloadClip,
}: CaptureThumbZoneProps) {
  const preset = getLayoutPreset(layoutPreset);
  const isPrePromptIdle = !cameraReady && shots.length === 0;
  const showStop = sequenceRunning || countdown !== null;

  return (
    <section
      aria-label="Vùng chụp và dải ảnh"
      className={cn(
        "z-[var(--z-sticky)] shrink-0 border-t px-3 pt-2 transition-colors duration-200",
        fillLightActive
          ? "border-transparent bg-white/50 backdrop-blur-sm"
          : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)]",
      )}
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      {/* Status + Auto-Sequence Pill Row */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="kb-tabular text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
          {sequenceRunning
            ? `Đang chụp tự động · Tấm ${activeSlotIndex + 1}/${targetShotCount}`
            : retakeSlotIndex !== null
              ? `Chụp lại ô #${retakeSlotIndex + 1}`
              : `Tấm ${Math.min(shots.length + 1, targetShotCount)}/${targetShotCount}${shootExtra ? " (Chụp thêm +2)" : ""}`}
        </span>

        <button
          type="button"
          aria-pressed={autoSequence}
          disabled={sequenceRunning}
          onClick={onToggleAutoSequence}
          className={cn(
            "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border px-3 text-[11px] font-extrabold transition-all active:scale-95 disabled:opacity-50",
            autoSequence
              ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)]",
          )}
        >
          <AutoSequenceIcon className="h-3.5 w-3.5" />
          <span>{autoSequence ? "Tự động: Bật" : "Tự động"}</span>
        </button>
      </div>

      <MobileShotStrip
        shots={shots}
        targetShotCount={targetShotCount}
        activeSlotIndex={activeSlotIndex}
        retakeSlotIndex={retakeSlotIndex}
        hideUploadTrigger={isPrePromptIdle}
        onSelectRetakeSlot={onSelectRetakeSlot}
        onDeleteShot={onDeleteShot}
        onTriggerUpload={onTriggerUpload}
      />

      {/* Primary Thumb-Zone Control Row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex min-w-0 items-center justify-start">
          <button
            type="button"
            onClick={onOpenModeSheet}
            className="flex min-h-12 max-w-full cursor-pointer items-center gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 py-1.5 text-left shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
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
                {flowMode === "frame-first" ? "Đổi khung" : preset.id.replace("x", "×")}
              </span>
              <span className="block truncate text-[10px] font-bold text-[var(--kb-ink-soft)]">
                {flowMode === "frame-first"
                  ? activeFrame?.name || "Chọn khung"
                  : shootExtra
                    ? `Chụp thêm ${targetShotCount}`
                    : `${targetShotCount} tấm`}
              </span>
            </span>
          </button>
        </div>

        {/* Center Shutter (muted while Pre-prompt card is active so zero duplicate CTAs) */}
        <div className="flex flex-col items-center">
          {showStop ? (
            <button
              type="button"
              onClick={onCancelSequence}
              aria-label="Dừng chụp"
              className="flex h-[66px] w-[66px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border-4 border-[var(--kb-danger-soft)] bg-[var(--kb-danger)] text-[10px] font-black text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)] active:translate-y-[3px]"
            >
              <ShutterStopIcon className="h-4 w-4" />
              <span>Dừng</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isCapturing || isPrePromptIdle}
              aria-label={
                cameraReady
                  ? retakeSlotIndex !== null
                    ? `Chụp lại ô ${retakeSlotIndex + 1}`
                    : `Chụp ảnh ô ${activeSlotIndex + 1}`
                  : "Bật máy ảnh ở khung phía trên"
              }
              onClick={onShutterPress}
              className={cn(
                "flex h-[66px] w-[66px] cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-1.5 shadow-[0_4px_0_var(--kb-ink-line-strong)] transition-transform active:translate-y-[3px]",
                (isCapturing || isPrePromptIdle) && "pointer-events-none opacity-35",
              )}
            >
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--kb-strawberry)] text-[11px] font-black text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]">
                {retakeSlotIndex !== null ? `#${retakeSlotIndex + 1}` : "CHỤP"}
              </span>
            </button>
          )}
        </div>

        {/* Right: Proceed to Editor + Optional BTS Clip Download */}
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
            disabled={shots.length === 0 || sequenceRunning}
            onClick={onProceedEditor}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-tile)] px-3 text-xs font-black transition-all active:translate-y-[2px]",
              shots.length > 0 && !sequenceRunning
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
