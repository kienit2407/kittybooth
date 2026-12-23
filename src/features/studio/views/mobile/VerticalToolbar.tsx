"use client";

import type { ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { GridOverlayIcon } from "@/components/icons/GridOverlayIcon";
import { LevelerGuideIcon } from "@/components/icons/LevelerGuideIcon";
import { MirrorFlipIcon } from "@/components/icons/MirrorFlipIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { cn } from "@/lib/utils";
import type {
  CaptureFlowMode,
  CaptureToolbarSettings,
} from "../../core/studio-types";

interface VerticalToolbarProps {
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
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
  onOpenPosePicker: () => void;
  onToggleRecord: () => void;
  onToggleGhost: () => void;
}

interface ToolItemProps {
  label: string;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  badge?: string;
  icon: ReactNode;
  onClick: () => void;
  className?: string;
}

function ToolButton({
  label,
  active = false,
  danger = false,
  disabled = false,
  badge,
  icon,
  onClick,
  className,
}: ToolItemProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative flex min-h-11 w-[56px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border px-1 py-1.5 text-center transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-45",
        danger
          ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-danger-edge)]"
          : active
            ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
            : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/94 text-[var(--kb-ink-deep)] shadow-xs backdrop-blur-xs",
        className,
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

export function VerticalToolbar({
  expanded,
  onExpandedChange,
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
  onOpenPosePicker,
  onToggleRecord,
  onToggleGhost,
}: VerticalToolbarProps) {
  const timerBadge =
    toolbar.timerSeconds > 0 ? `${toolbar.timerSeconds}s` : "Tắt";
  const hasSecondaryActive =
    toolbar.gridEnabled ||
    toolbar.levelerEnabled ||
    isRecording;

  return (
    <aside
      aria-label="Thanh công cụ chụp ảnh"
      className="absolute top-2.5 right-2 z-[var(--z-header)] flex flex-col items-end gap-1.5"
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

      <ToolButton
        label="Tạo dáng"
        active={toolbar.poseGuide !== "off"}
        icon={<PoseGuideIcon className="h-[18px] w-[18px]" />}
        onClick={onOpenPosePicker}
      />

      {flowMode === "frame-first" && (
        <ToolButton
          label="Khung mờ"
          active={toolbar.ghostOverlayEnabled}
          icon={<GhostOverlayIcon className="h-[18px] w-[18px]" />}
          onClick={onToggleGhost}
        />
      )}

      {/* Compact 2-column Popover for Secondary Tools (No scrolling, never clips) */}
      <Popover.Root open={expanded} onOpenChange={onExpandedChange}>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-expanded={expanded}
            aria-label="Mở thêm công cụ chụp"
            className={cn(
              "relative flex min-h-11 w-[56px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border px-1 py-1.5 shadow-xs transition-transform active:scale-95",
              expanded || hasSecondaryActive
                ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                : "border-[var(--kb-ink-line-strong)] bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]",
            )}
          >
            <BoothSettingsIcon className="h-[18px] w-[18px]" />
            <span className="text-[9.5px] font-black">
              {expanded ? "Đóng" : "Thêm"}
            </span>
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            side="left"
            align="end"
            sideOffset={10}
            collisionPadding={12}
            className="z-[var(--z-popover)] w-[228px] animate-[kb-modal-card-in_160ms_var(--kb-ease-snappy)] rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-bento)] outline-none"
          >
            <p className="mb-2 px-1 text-[11px] font-black text-[var(--kb-ink-soft)]">
              Công cụ hỗ trợ chụp
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <ToolButton
                className="w-full"
                label="Lưới 3×3"
                active={toolbar.gridEnabled}
                icon={<GridOverlayIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleGrid}
              />
              <ToolButton
                className="w-full"
                label="Cân bằng"
                active={toolbar.levelerEnabled}
                icon={<LevelerGuideIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleLeveler}
              />
              <ToolButton
                className="w-full"
                label="Lật gương"
                active={toolbar.mirror}
                icon={<MirrorFlipIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleMirror}
              />
              <ToolButton
                className="w-full"
                label={isRecording ? "Dừng BTS" : "Quay BTS"}
                danger={isRecording}
                disabled={!canRecordVideo}
                icon={<RecordVideoIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleRecord}
              />
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </aside>
  );
}
