"use client";

import { useState } from "react";
import { AutoSequenceIcon } from "@/components/icons/AutoSequenceIcon";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { FramePickerIcon } from "@/components/icons/FramePickerIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { ShutterStopIcon } from "@/components/icons/ShutterStopIcon";
import { cn } from "@/lib/utils";
import { KITTY_PRESS_TRANSITION, KITTY_PRESS_POINTERS } from "@/components/ui/kitty-press";
import {
  getLayoutPreset,
  getShotPreviewUrl,
  type CaptureFlowMode,
  type CaptureLayoutPresetId,
  type RecordedVideoClip,
  type StudioFrame,
  type StudioShot,
} from "../../core/studio-types";
import { MobileShotsSheet } from "./MobileShotsSheet";
import { MobileShotStrip } from "./MobileShotStrip";
import { StackedPhotoDeckButton } from "./StackedPhotoDeckButton";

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
  ghostOverlayEnabled?: boolean;
  ghostOpacity?: number;
  onToggleGhost?: (enabled: boolean) => void;
  onChangeGhostOpacity?: (opacity: number) => void;
  recordedClip: RecordedVideoClip | null;
  onToggleAutoSequence: () => void;
  onShutterPress: () => void;
  onCancelSequence: () => void;
  onSelectRetakeSlot: (slotIndex: number) => void;
  onDeleteShot: (shotId: string) => void;
  onTriggerUpload: (slotIndex?: number) => void;
  onSwapShotSlots?: (slotA: number, slotB: number) => void;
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
  onSwapShotSlots,
  onOpenModeSheet,
  onProceedEditor,
  onDownloadClip,
}: CaptureThumbZoneProps) {
  const [shotsSheetOpen, setShotsSheetOpen] = useState(false);
  const preset = getLayoutPreset(layoutPreset);
  const isPrePromptIdle = !cameraReady && shots.length === 0;
  const showStop = sequenceRunning || countdown !== null;
  const latestShot = shots.at(-1) ?? null;

  return (
    <>
      <section
        aria-label="Vùng chụp và dải ảnh"
        className={cn(
          "z-[var(--z-sticky)] shrink-0 border-t px-3 pt-2 transition-colors duration-200",
          fillLightActive
            ? "border-transparent bg-transparent"
            : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)]",
        )}
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        {/* Status + Auto-Sequence Pill Row */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            {...KITTY_PRESS_POINTERS}
            onClick={onOpenModeSheet}
            className={cn("inline-flex min-h-9 max-w-[58%] cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2 text-[11px] font-black text-[var(--kb-ink-deep)] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px]", KITTY_PRESS_TRANSITION)}
          >
            {flowMode === "frame-first" ? (
              <FramePickerIcon className="size-5" />
            ) : (
              <LayoutModeIcon className="size-5" />
            )}
            <span className="truncate">
              {flowMode === "frame-first"
                ? activeFrame?.name || "Chọn khung"
                : `${preset.id.replace("x", "×")}${shootExtra ? " +2" : ""}`}
            </span>
          </button>

          <button
            type="button"
            {...KITTY_PRESS_POINTERS}
            aria-pressed={autoSequence}
            disabled={sequenceRunning}
            onClick={onToggleAutoSequence}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border px-[9px] text-[11px] font-extrabold motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] disabled:opacity-50",
              KITTY_PRESS_TRANSITION,
              autoSequence
                ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-none"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)]",
            )}
          >
            <AutoSequenceIcon className="size-5 shrink-0" />
            <span>{autoSequence ? "Tự động: Bật" : "Tự động"}</span>
          </button>
        </div>

        {/* Keep shot preview strip above thumb controls */}
        <MobileShotStrip
          shots={shots}
          targetShotCount={targetShotCount}
          activeSlotIndex={activeSlotIndex}
          retakeSlotIndex={retakeSlotIndex}
          hideUploadTrigger
          onSelectRetakeSlot={onSelectRetakeSlot}
          onDeleteShot={onDeleteShot}
          onTriggerUpload={onTriggerUpload}
        />

        {/* Primary Thumb-Zone Control Row: Stacked Photo Deck Sheet | Center Shutter | Edit */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex min-w-0 items-center justify-start">
            <StackedPhotoDeckButton
              previewUrl={latestShot ? getShotPreviewUrl(latestShot) : undefined}
              count={shots.length}
              target={targetShotCount}
              disabled={sequenceRunning}
              onClick={() => setShotsSheetOpen(true)}
            />
          </div>

          {/* Center Shutter */}
          <div className="flex flex-col items-center">
            {showStop ? (
              <button
                type="button"
                {...KITTY_PRESS_POINTERS}
                onClick={onCancelSequence}
                aria-label="Dừng chụp"
                className={cn("relative flex h-[70px] w-[70px] cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--kb-danger)]/55 bg-[var(--kb-surface-card)] p-1.5 shadow-[0_4px_0_var(--kb-danger-soft)] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[0_1px_0_var(--kb-danger-soft)]", KITTY_PRESS_TRANSITION)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 76 22"
                  fill="none"
                  className="pointer-events-none absolute -top-2.5 left-1/2 w-[62px] -translate-x-1/2"
                >
                  <path
                    d="M12 20L9 5C8.5 2.4 11.4 0.8 13.5 2.4L26 12Z"
                    fill="var(--kb-danger)"
                    stroke="var(--kb-surface-card)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path d="M13 15.5L11.8 7.5L19.5 13Z" fill="var(--kb-danger-soft)" />
                  <path
                    d="M64 20L67 5C67.5 2.4 64.6 0.8 62.5 2.4L50 12Z"
                    fill="var(--kb-danger)"
                    stroke="var(--kb-surface-card)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path d="M63 15.5L64.2 7.5L56.5 13Z" fill="var(--kb-danger-soft)" />
                </svg>
                <span className="relative flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-danger-edge)]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 left-2.5 h-3 w-8 rounded-full bg-white/24 blur-[1px]"
                  />
                  <ShutterStopIcon className="h-4 w-4" />
                  <span className="font-[family-name:var(--font-display)] text-[10.5px] leading-none font-extrabold">
                    Dừng
                  </span>
                </span>
              </button>
            ) : (
              <button
                type="button"
                {...KITTY_PRESS_POINTERS}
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
                  "group relative flex h-[70px] w-[70px] cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--kb-strawberry)]/55 bg-[var(--kb-surface-card)] p-1.5 shadow-[0_4px_0_var(--kb-strawberry-soft),0_10px_20px_-10px_rgba(201,77,97,0.45)] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[0_1px_0_var(--kb-strawberry-soft),0_4px_10px_-8px_rgba(201,77,97,0.45)]",
                  KITTY_PRESS_TRANSITION,
                  (isCapturing || isPrePromptIdle) && "pointer-events-none opacity-35",
                )}
              >
                {/* Cute Cat Ears sprouting on top of the circular shutter */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 76 22"
                  fill="none"
                  className="pointer-events-none absolute -top-2.5 left-1/2 w-[62px] -translate-x-1/2"
                >
                  <path
                    d="M12 20L9 5C8.5 2.4 11.4 0.8 13.5 2.4L26 12Z"
                    fill="var(--kb-strawberry)"
                    stroke="var(--kb-surface-card)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path d="M13 15.5L11.8 7.5L19.5 13Z" fill="var(--kb-strawberry-soft)" />
                  <path
                    d="M64 20L67 5C67.5 2.4 64.6 0.8 62.5 2.4L50 12Z"
                    fill="var(--kb-strawberry)"
                    stroke="var(--kb-surface-card)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path d="M63 15.5L64.2 7.5L56.5 13Z" fill="var(--kb-strawberry-soft)" />
                </svg>

                {/* Tiny twinkling golden butter sparkle */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="kb-sparkle-twinkle pointer-events-none absolute -top-1 -right-1 size-4"
                >
                  <path
                    d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                    fill="var(--kb-butter)"
                  />
                </svg>

                {/* Plump Strawberry Inner Core with Glaze & Mini Paw Accent */}
                <span className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 left-2.5 h-3 w-8 rounded-full bg-white/28 blur-[1px]"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 16"
                    fill="none"
                    className="mb-0.5 h-3 w-4 opacity-90"
                  >
                    <ellipse cx="12" cy="11.5" rx="4.2" ry="3.1" fill="currentColor" />
                    <circle cx="7.4" cy="6.8" r="1.7" fill="currentColor" />
                    <circle cx="12" cy="4.8" r="1.8" fill="currentColor" />
                    <circle cx="16.6" cy="6.8" r="1.7" fill="currentColor" />
                  </svg>
                  <span className="font-[family-name:var(--font-display)] text-[11px] leading-none font-extrabold tracking-wide">
                    {retakeSlotIndex !== null ? `Ô ${retakeSlotIndex + 1}` : "CHỤP"}
                  </span>
                </span>
              </button>
            )}
          </div>

          {/* Right: Proceed to Editor + Optional BTS Clip Download */}
          <div className="flex min-w-0 items-center justify-end gap-1.5">
            {recordedClip && (
              <button
                type="button"
                {...KITTY_PRESS_POINTERS}
                onClick={onDownloadClip}
                aria-label="Tải video hậu trường vừa quay"
                className={cn("flex h-12 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-mint-deep)] bg-[var(--kb-mint-soft)] text-[var(--kb-mint-deep)] shadow-[0_2px_0_var(--kb-mint-deep)] motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-none", KITTY_PRESS_TRANSITION)}
              >
                <DownloadClipIcon className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              {...KITTY_PRESS_POINTERS}
              disabled={shots.length === 0 || sequenceRunning}
              onClick={onProceedEditor}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-tile)] px-3 text-xs font-black motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[3px]",
                KITTY_PRESS_TRANSITION,
                shots.length > 0 && !sequenceRunning
                  ? "bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-butter)] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-[var(--kb-shadow-btn-butter-pressed)]"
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

      <MobileShotsSheet
        open={shotsSheetOpen}
        onOpenChange={setShotsSheetOpen}
        shots={shots}
        targetShotCount={targetShotCount}
        activeSlotIndex={activeSlotIndex}
        retakeSlotIndex={retakeSlotIndex}
        sequenceRunning={sequenceRunning}
        onSelectRetakeSlot={onSelectRetakeSlot}
        onDeleteShot={onDeleteShot}
        onTriggerUpload={onTriggerUpload}
        onSwapShotSlots={(a, b) => onSwapShotSlots?.(a, b)}
        onProceedEditor={onProceedEditor}
      />
    </>
  );
}
