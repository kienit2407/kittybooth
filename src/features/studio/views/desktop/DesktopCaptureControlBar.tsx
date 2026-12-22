"use client";

import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { GridOverlayIcon } from "@/components/icons/GridOverlayIcon";
import { MirrorFlipIcon } from "@/components/icons/MirrorFlipIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { cn } from "@/lib/utils";
import type {
  CaptureFlowMode,
  CaptureToolbarSettings,
} from "../../core/studio-types";

interface DesktopCaptureControlBarProps {
  flowMode: CaptureFlowMode;
  toolbar: CaptureToolbarSettings;
  cameraReady: boolean;
  isCapturing: boolean;
  countdown: number | null;
  canFlipCamera: boolean;
  canRecordVideo: boolean;
  isRecording: boolean;
  onShutterPress: () => void;
  onCancelCountdown: () => void;
  onCycleTimer: () => void;
  onToggleMirror: () => void;
  onToggleGrid: () => void;
  onToggleFillLight: () => void;
  onCyclePoseGuide: () => void;
  onToggleGhost: () => void;
  onToggleRecord: () => void;
  onFlipCamera: () => void;
}

const POSE_LABELS = {
  off: "Dáng",
  solo: "1 người",
  couple: "2 người",
  group: "Nhóm",
} as const;

export function DesktopCaptureControlBar({
  flowMode,
  toolbar,
  cameraReady,
  isCapturing,
  countdown,
  canFlipCamera,
  canRecordVideo,
  isRecording,
  onShutterPress,
  onCancelCountdown,
  onCycleTimer,
  onToggleMirror,
  onToggleGrid,
  onToggleFillLight,
  onCyclePoseGuide,
  onToggleGhost,
  onToggleRecord,
  onFlipCamera,
}: DesktopCaptureControlBarProps) {
  const pillBtn = (active: boolean) =>
    cn(
      "flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-control)] border px-3 text-xs font-extrabold transition-all active:translate-y-[1px]",
      active
        ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)] text-[var(--kb-strawberry-deep)]"
        : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
    );

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-4 py-2.5 shadow-[var(--kb-shadow-soft)]">
      {/* Left studio toggles */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={onCycleTimer} className={pillBtn(toolbar.timerSeconds > 0)}>
          <TimerCountdownIcon className="h-4 w-4" />
          <span className="kb-tabular">
            {toolbar.timerSeconds > 0 ? `${toolbar.timerSeconds}s` : "Tắt"}
          </span>
        </button>

        <button type="button" onClick={onToggleMirror} className={pillBtn(toolbar.mirror)}>
          <MirrorFlipIcon className="h-4 w-4" />
          <span>Gương</span>
        </button>

        <button type="button" onClick={onToggleGrid} className={pillBtn(toolbar.gridEnabled)}>
          <GridOverlayIcon className="h-4 w-4" />
          <span>Lưới</span>
        </button>

        <button
          type="button"
          onClick={onToggleFillLight}
          className={pillBtn(toolbar.fillLightEnabled)}
        >
          <FillLightIcon className="h-4 w-4" />
          <span>Đèn</span>
        </button>
      </div>

      {/* Center primary Shutter CTA */}
      <div className="flex items-center gap-3">
        {countdown !== null ? (
          <button
            type="button"
            onClick={onCancelCountdown}
            className="min-h-12 cursor-pointer rounded-[var(--kb-radius-pill)] bg-[var(--kb-danger)] px-6 text-sm font-black text-[var(--kb-strawberry-fg)] shadow-[0_4px_0_var(--kb-danger-edge)]"
          >
            Hủy đếm ngược (Esc)
          </button>
        ) : (
          <button
            type="button"
            disabled={isCapturing}
            onClick={onShutterPress}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-7 text-sm font-black text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:brightness-[1.03] active:translate-y-[2px] disabled:opacity-50"
          >
            <span className="h-3.5 w-3.5 rounded-full border-2 border-[var(--kb-surface-card)] bg-[var(--kb-butter)]" />
            <span>{cameraReady ? "CHỤP ẢNH (Space)" : "Bật Camera"}</span>
          </button>
        )}
      </div>

      {/* Right studio toggles */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onCyclePoseGuide}
          className={pillBtn(toolbar.poseGuide !== "off")}
        >
          <PoseGuideIcon className="h-4 w-4" />
          <span>{POSE_LABELS[toolbar.poseGuide]}</span>
        </button>

        {flowMode === "frame-first" && (
          <button
            type="button"
            onClick={onToggleGhost}
            className={pillBtn(toolbar.ghostOverlayEnabled)}
          >
            <GhostOverlayIcon className="h-4 w-4" />
            <span>Khung mờ</span>
          </button>
        )}

        {canRecordVideo && cameraReady && (
          <button
            type="button"
            onClick={onToggleRecord}
            className={pillBtn(isRecording)}
          >
            <RecordVideoIcon className="h-4 w-4" />
            <span>{isRecording ? "Dừng quay" : "Quay BTS"}</span>
          </button>
        )}

        {canFlipCamera && cameraReady && (
          <button
            type="button"
            onClick={onFlipCamera}
            aria-label="Đổi camera"
            className={pillBtn(false)}
          >
            <FlipCameraIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
