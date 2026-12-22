"use client";

import type { ReactNode } from "react";
import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { ExpandToolbarIcon } from "@/components/icons/ExpandToolbarIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { GridOverlayIcon } from "@/components/icons/GridOverlayIcon";
import { LevelerGuideIcon } from "@/components/icons/LevelerGuideIcon";
import { MirrorFlipIcon } from "@/components/icons/MirrorFlipIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { SoundMutedIcon } from "@/components/icons/SoundMutedIcon";
import { SoundOnIcon } from "@/components/icons/SoundOnIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import type {
  CaptureFlowMode,
  CaptureToolbarSettings,
} from "../../core/studio-types";
import { cn } from "@/lib/utils";

interface VerticalToolbarProps {
  expanded: boolean;
  onToggleExpand: () => void;
  flowMode: CaptureFlowMode;
  toolbar: CaptureToolbarSettings;
  hasBeautyActive: boolean;
  canFlipCamera: boolean;
  canRecordVideo: boolean;
  isRecording: boolean;
  onFlipCamera: () => void;
  onToggleFillLight: () => void;
  onToggleLeveler: () => void;
  onToggleGrid: () => void;
  onCycleTimer: () => void;
  onToggleMirror: () => void;
  onOpenBeauty: () => void;
  onToggleRecord: () => void;
  onCyclePoseGuide: () => void;
  onToggleGhost: () => void;
  onToggleSound: () => void;
}

interface ToolItemProps {
  label: string;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  badge?: string;
  icon: ReactNode;
  onClick: () => void;
}

function ToolButton({
  label,
  active = false,
  danger = false,
  disabled = false,
  badge,
  icon,
  onClick,
}: ToolItemProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative flex min-h-11 w-[58px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border px-1 py-1.5 text-center transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-45",
        danger
          ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-danger-edge)]"
          : active
            ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
            : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 text-[var(--kb-ink-deep)] shadow-xs backdrop-blur-xs",
      )}
    >
      {badge && (
        <span className="kb-tabular absolute top-0.5 right-0.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-1 py-px text-[8.5px] leading-none font-black text-[var(--kb-ink-deep)]">
          {badge}
        </span>
      )}
      {icon}
      <span className="w-full truncate text-[9.5px] leading-tight font-extrabold">
        {label}
      </span>
    </button>
  );
}

const POSE_SHORT: Record<CaptureToolbarSettings["poseGuide"], string> = {
  off: "Dáng",
  solo: "1 người",
  couple: "Cặp đôi",
  group: "Nhóm",
};

export function VerticalToolbar({
  expanded,
  onToggleExpand,
  flowMode,
  toolbar,
  hasBeautyActive,
  canFlipCamera,
  canRecordVideo,
  isRecording,
  onFlipCamera,
  onToggleFillLight,
  onToggleLeveler,
  onToggleGrid,
  onCycleTimer,
  onToggleMirror,
  onOpenBeauty,
  onToggleRecord,
  onCyclePoseGuide,
  onToggleGhost,
  onToggleSound,
}: VerticalToolbarProps) {
  const timerBadge =
    toolbar.timerSeconds > 0 ? `${toolbar.timerSeconds}s` : "Tắt";

  return (
    <aside
      aria-label="Thanh công cụ chụp ảnh"
      className="kb-scroll-contain absolute top-2.5 right-2 bottom-2 z-[var(--z-header)] flex flex-col items-end gap-1.5 overflow-x-hidden overflow-y-auto"
    >
      <ToolButton
        label="Lật cam"
        disabled={!canFlipCamera}
        icon={<FlipCameraIcon className="h-[18px] w-[18px]" />}
        onClick={onFlipCamera}
      />

      <ToolButton
        label="Hẹn giờ"
        active={toolbar.timerSeconds > 0}
        badge={timerBadge}
        icon={<TimerCountdownIcon className="h-[18px] w-[18px]" />}
        onClick={onCycleTimer}
      />

      <ToolButton
        label="Làm đẹp"
        active={hasBeautyActive}
        icon={<BeautySparkleIcon className="h-[18px] w-[18px]" />}
        onClick={onOpenBeauty}
      />

      <ToolButton
        label="Đèn sáng"
        active={toolbar.fillLightEnabled}
        icon={<FillLightIcon className="h-[18px] w-[18px]" />}
        onClick={onToggleFillLight}
      />

      {expanded && (
        <>
          <ToolButton
            label="Lật gương"
            active={toolbar.mirror}
            icon={<MirrorFlipIcon className="h-[18px] w-[18px]" />}
            onClick={onToggleMirror}
          />

          <ToolButton
            label="Lưới 3×3"
            active={toolbar.gridEnabled}
            icon={<GridOverlayIcon className="h-[18px] w-[18px]" />}
            onClick={onToggleGrid}
          />

          <ToolButton
            label="Cân bằng"
            active={toolbar.levelerEnabled}
            icon={<LevelerGuideIcon className="h-[18px] w-[18px]" />}
            onClick={onToggleLeveler}
          />

          <ToolButton
            label={POSE_SHORT[toolbar.poseGuide]}
            active={toolbar.poseGuide !== "off"}
            icon={<PoseGuideIcon className="h-[18px] w-[18px]" />}
            onClick={onCyclePoseGuide}
          />

          <ToolButton
            label={isRecording ? "Dừng BTS" : "Quay BTS"}
            danger={isRecording}
            disabled={!canRecordVideo}
            icon={<RecordVideoIcon className="h-[18px] w-[18px]" />}
            onClick={onToggleRecord}
          />

          {flowMode === "frame-first" && (
            <ToolButton
              label="Khung mờ"
              active={toolbar.ghostOverlayEnabled}
              icon={<GhostOverlayIcon className="h-[18px] w-[18px]" />}
              onClick={onToggleGhost}
            />
          )}

          <ToolButton
            label={toolbar.soundMuted ? "Tắt tiếng" : "Âm thanh"}
            active={!toolbar.soundMuted}
            icon={
              toolbar.soundMuted ? (
                <SoundMutedIcon className="h-[18px] w-[18px]" />
              ) : (
                <SoundOnIcon className="h-[18px] w-[18px]" />
              )
            }
            onClick={onToggleSound}
          />
        </>
      )}

      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggleExpand}
        className="flex min-h-10 w-[58px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line-strong)] bg-[var(--kb-butter-soft)] px-1 py-1 text-[var(--kb-ink-deep)] shadow-xs transition-transform active:scale-95"
      >
        <ExpandToolbarIcon
          className={cn(
            "h-4 w-4 transition-transform duration-200",
            expanded && "rotate-180",
          )}
        />
        <span className="text-[9.5px] font-black">
          {expanded ? "Thu gọn" : "Thêm"}
        </span>
      </button>
    </aside>
  );
}
