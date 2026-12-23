"use client";

import type { ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { GridOverlayIcon } from "@/components/icons/GridOverlayIcon";
import { MirrorFlipIcon } from "@/components/icons/MirrorFlipIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  FILL_LIGHT_PRESETS,
  type CaptureFlowMode,
  type CaptureToolbarSettings,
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
  onChangeFillWarmth?: (warmth: number) => void;
  onChangeFillIntensity?: (intensity: number) => void;
  onToggleLeveler?: () => void;
  onToggleGrid: () => void;
  onCycleTimer: () => void;
  onToggleMirror: () => void;
  onOpenBeauty: () => void;
  onOpenPosePicker: () => void;
  onToggleRecord: () => void;
  onToggleGhost: () => void;
  onChangeGhostOpacity?: (opacity: number) => void;
}

interface ToolItemProps {
  label: string;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  badge?: string;
  showLabel?: boolean;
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
  showLabel = false,
  icon,
  onClick,
  className,
}: ToolItemProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "kb-hover-icon-btn relative flex shrink-0 cursor-pointer items-center justify-center transition-all active:scale-92 disabled:cursor-not-allowed disabled:opacity-45",
        showLabel
          ? "min-h-11 w-full flex-col gap-0.5 rounded-[var(--kb-radius-control)] border px-2 py-1.5 text-center"
          : "size-11 rounded-full border p-1 shadow-xs backdrop-blur-md",
        danger
          ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-danger-edge)]"
          : active
            ? showLabel
              ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
              : "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/88 text-[var(--kb-ink-deep)] ring-2 ring-[var(--kb-strawberry)]/30"
            : showLabel
              ? "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
              : "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/68 text-[var(--kb-ink-deep)]",
        className,
      )}
    >
      {badge && (
        <span className="kb-tabular absolute -top-0.5 -right-0.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-1.5 py-0.5 text-[8.5px] leading-none font-black text-[var(--kb-ink-deep)] shadow-xs">
          {badge}
        </span>
      )}
      {icon}
      {showLabel && (
        <span className="w-full truncate text-[10px] leading-tight font-extrabold">
          {label}
        </span>
      )}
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
  onChangeFillWarmth,
  onChangeFillIntensity,
  onToggleGrid,
  onCycleTimer,
  onToggleMirror,
  onOpenBeauty,
  onOpenPosePicker,
  onToggleRecord,
  onToggleGhost,
  onChangeGhostOpacity,
}: VerticalToolbarProps) {
  const timerBadge =
    toolbar.timerSeconds > 0 ? `${toolbar.timerSeconds}s` : "Tắt";
  const hasSecondaryActive = toolbar.gridEnabled || isRecording;

  return (
    <aside
      aria-label="Thanh công cụ chụp ảnh"
      className="absolute top-3.5 right-3.5 z-[var(--z-header)] flex flex-col items-end gap-1.5"
    >
      <ToolButton
        label="Lật cam"
        disabled={!canFlipCamera}
        icon={<FlipCameraIcon className="size-6" />}
        onClick={onFlipCamera}
      />

      <ToolButton
        label="Hẹn giờ"
        active={toolbar.timerSeconds > 0}
        badge={timerBadge}
        icon={<TimerCountdownIcon className="size-6" />}
        onClick={onCycleTimer}
      />

      <ToolButton
        label="Làm đẹp"
        active={hasBeautyActive}
        icon={<BeautySparkleIcon className="size-6" />}
        onClick={onOpenBeauty}
      />

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label="Đèn trợ sáng"
            aria-pressed={toolbar.fillLightEnabled}
            className={cn(
              "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border p-1 shadow-xs backdrop-blur-md transition-all active:scale-92",
              toolbar.fillLightEnabled
                ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/92 text-[var(--kb-ink-deep)] ring-2 ring-[var(--kb-butter)]/45"
                : "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/68 text-[var(--kb-ink-deep)]",
            )}
          >
            <FillLightIcon className="size-6" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side="left"
            align="center"
            sideOffset={10}
            collisionPadding={12}
            className="z-[var(--z-popover)] w-[256px] animate-[kb-modal-card-in_160ms_var(--kb-ease-snappy)] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[var(--kb-ink-deep)]">
                  Đèn trợ sáng màn hình
                </span>
                <KittySwitch
                  checked={toolbar.fillLightEnabled}
                  onCheckedChange={() => onToggleFillLight()}
                  ariaLabel="Bật hoặc tắt đèn trợ sáng"
                />
              </div>

              {toolbar.fillLightEnabled && (
                <>
                  <div className="space-y-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2.5">
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--kb-ink-deep)]">
                      <span>Ấm</span>
                      <span className="text-[10px] font-bold text-[var(--kb-ink-soft)]">
                        Nhiệt độ màu
                      </span>
                      <span>Lạnh</span>
                    </div>
                    <div className="py-2">
                      <input
                        type="range"
                        aria-label="Chỉnh nhiệt độ ánh sáng từ ấm sang lạnh"
                        min={0}
                        max={100}
                        step={2}
                        value={toolbar.fillLightWarmth}
                        onChange={(e) =>
                          onChangeFillWarmth?.(Number(e.currentTarget.value))
                        }
                        className="kb-range block h-4 rounded-full border border-[var(--kb-ink-line-strong)]/60"
                        style={{
                          background:
                            "linear-gradient(90deg, #ffbe6b 0%, #ffffff 50%, #b8dbff 100%)",
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {FILL_LIGHT_PRESETS.map((preset) => {
                        const active =
                          Math.abs(toolbar.fillLightWarmth - preset.warmth) <= 12;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChangeFillWarmth?.(preset.warmth)}
                            className={cn(
                              "min-h-7 cursor-pointer rounded-[var(--kb-radius-pill)] border px-1.5 text-[10px] font-extrabold transition-colors",
                              active
                                ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                                : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)]",
                            )}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {onChangeFillIntensity && (
                    <KittySlider
                      label="Độ sáng đèn"
                      min={50}
                      max={100}
                      step={5}
                      value={toolbar.fillLightIntensity}
                      tone="butter"
                      onValueChange={onChangeFillIntensity}
                    />
                  )}
                </>
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <ToolButton
        label="Tạo dáng"
        active={toolbar.poseGuide !== "off"}
        icon={<PoseGuideIcon className="size-6" />}
        onClick={onOpenPosePicker}
      />

      {flowMode === "frame-first" && (
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="Chỉnh lớp khung mờ"
              aria-pressed={toolbar.ghostOverlayEnabled}
              className={cn(
                "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border p-1 shadow-xs backdrop-blur-md transition-all active:scale-92",
                toolbar.ghostOverlayEnabled
                  ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/88 text-[var(--kb-ink-deep)] ring-2 ring-[var(--kb-strawberry)]/30"
                  : "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/68 text-[var(--kb-ink-deep)]",
              )}
            >
              <GhostOverlayIcon className="size-6" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              side="left"
              align="center"
              sideOffset={10}
              collisionPadding={12}
              className="z-[var(--z-popover)] w-[240px] animate-[kb-modal-card-in_160ms_var(--kb-ease-snappy)] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[var(--kb-ink-deep)]">
                    Lớp khung mờ
                  </span>
                  <KittySwitch
                    checked={toolbar.ghostOverlayEnabled}
                    onCheckedChange={() => onToggleGhost()}
                    ariaLabel="Bật hoặc tắt lớp khung mờ"
                  />
                </div>
                {toolbar.ghostOverlayEnabled && onChangeGhostOpacity && (
                  <KittySlider
                    label="Độ rõ khung"
                    min={20}
                    max={90}
                    step={5}
                    value={Math.round(toolbar.ghostOpacity * 100)}
                    tone="strawberry"
                    onValueChange={(val) => onChangeGhostOpacity(val / 100)}
                  />
                )}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}

      {/* Compact 2-column Popover for Secondary Tools (Labels appear only inside Expanded Popover) */}
      <Popover.Root open={expanded} onOpenChange={onExpandedChange}>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Đóng công cụ phụ" : "Mở thêm công cụ chụp"}
            className={cn(
              "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border p-1 shadow-xs backdrop-blur-md transition-all active:scale-92",
              expanded || hasSecondaryActive
                ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/90 text-[var(--kb-ink-deep)] ring-2 ring-[var(--kb-butter)]/45"
                : "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/68 text-[var(--kb-ink-deep)]",
            )}
          >
            <BoothSettingsIcon className="size-6" />
            {hasSecondaryActive && !expanded && (
              <span
                aria-hidden="true"
                className="absolute top-0.5 right-0.5 size-2.5 rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)]"
              />
            )}
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            side="left"
            align="end"
            sideOffset={10}
            collisionPadding={12}
            className="z-[var(--z-popover)] w-[228px] animate-[kb-modal-card-in_160ms_var(--kb-ease-snappy)] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-soft)] outline-none"
          >
            <p className="mb-2 px-1 text-[11px] font-black text-[var(--kb-ink-soft)]">
              Công cụ hỗ trợ chụp
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <ToolButton
                showLabel
                label="Lưới 3×3"
                active={toolbar.gridEnabled}
                icon={<GridOverlayIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleGrid}
              />
              <ToolButton
                showLabel
                label="Lật gương"
                active={toolbar.mirror}
                icon={<MirrorFlipIcon className="h-[18px] w-[18px]" />}
                onClick={onToggleMirror}
              />
              <ToolButton
                showLabel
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
