"use client";

import "@/components/ui/overlay-motion.css";

import type { ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { CameraSourceIcon } from "@/components/icons/CameraSourceIcon";
import { GridOverlayIcon } from "@/components/icons/GridOverlayIcon";
import { MirrorFlipIcon } from "@/components/icons/MirrorFlipIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { KITTY_PRESS_TRANSITION, KITTY_PRESS_POINTERS } from "@/components/ui/kitty-press";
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
  cameraReady: boolean;
  canRecordVideo: boolean;
  onToggleGrid: () => void;
  onToggleMirror: () => void;
  onToggleRecord: () => void;
  onOpenCameraSource: () => void;
  isRecording: boolean;
  onFlipCamera: () => void;
  onToggleFillLight: () => void;
  onChangeFillWarmth?: (warmth: number) => void;
  onChangeFillIntensity?: (intensity: number) => void;
  onToggleLeveler?: () => void;
  onCycleTimer: () => void;
  onOpenBeauty: () => void;
  onOpenPosePicker: () => void;
  onToggleGhost: () => void;
  onChangeGhostOpacity?: (opacity: number) => void;
}

const TOOL_DISC = cn("kb-hover-icon-btn relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] p-1 shadow-xs backdrop-blur-md motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-none disabled:opacity-45", KITTY_PRESS_TRANSITION);
const TOOL_NEUTRAL = "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/74 text-[var(--kb-ink-deep)]";

interface ToolItemProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  danger?: boolean;
  badge?: string;
  icon: ReactNode;
  onClick: () => void;
}

function ToolButton({
  label,
  active = false,
  disabled = false,
  showLabel = false,
  danger = false,
  badge,
  icon,
  onClick,
}: ToolItemProps) {
  return (
    <button
      type="button"
      {...KITTY_PRESS_POINTERS}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        showLabel
          ? cn("kb-hover-icon-btn relative flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border px-2 py-1.5 text-center motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] disabled:opacity-45", KITTY_PRESS_TRANSITION)
          : TOOL_DISC,
        danger ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)]"
          : active ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/92 text-[var(--kb-ink-deep)]"
            : showLabel ? "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]" : TOOL_NEUTRAL,
      )}
    >
      {badge && (
        <span className="kb-tabular absolute -top-0.5 -right-0.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-1.5 py-0.5 text-[8.5px] leading-none font-black text-[var(--kb-ink-deep)] shadow-xs">
          {badge}
        </span>
      )}
      {icon}
      {showLabel && <span className="w-full truncate text-[10px] leading-tight font-extrabold">{label}</span>}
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
  cameraReady,
  canRecordVideo,
  onToggleGrid,
  onToggleMirror,
  onToggleRecord,
  onOpenCameraSource,
  isRecording,
  onFlipCamera,
  onToggleFillLight,
  onChangeFillWarmth,
  onChangeFillIntensity,
  onCycleTimer,
  onOpenBeauty,
  onOpenPosePicker,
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
      {cameraReady && <>
      <ToolButton
        label="Lật cam"
        disabled={!canFlipCamera}
        icon={<FlipCameraIcon className="size-[25px] text-[var(--kb-mint-deep)]" />}
        onClick={onFlipCamera}
      />

      <ToolButton
        label="Hẹn giờ"
        active={toolbar.timerSeconds > 0}
        badge={timerBadge}
        icon={<TimerCountdownIcon className="size-[23px]" />}
        onClick={onCycleTimer}
      />

      <ToolButton
        label="Làm đẹp"
        active={hasBeautyActive}
        icon={<BeautySparkleIcon className="size-[23px]" />}
        onClick={onOpenBeauty}
      />

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            {...KITTY_PRESS_POINTERS}
            aria-label="Đèn trợ sáng"
            aria-pressed={toolbar.fillLightEnabled}
            className={cn(
              TOOL_DISC,
              toolbar.fillLightEnabled
                ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/92 text-[var(--kb-ink-deep)]"
                : TOOL_NEUTRAL,
            )}
          >
            <FillLightIcon className="size-[22px]" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side="left"
            align="center"
            sideOffset={10}
            collisionPadding={12}
            className="z-[var(--z-popover)] w-[256px] kb-popover-motion rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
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
                        className="kb-range kb-temperature-range block h-4 rounded-full border border-[var(--kb-ink-line-strong)]/60"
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
              {...KITTY_PRESS_POINTERS}
              aria-label="Chỉnh lớp khung mờ"
              aria-pressed={toolbar.ghostOverlayEnabled}
              className={cn(
                TOOL_DISC,
                toolbar.ghostOverlayEnabled
                  ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/88 text-[var(--kb-ink-deep)]"
                  : TOOL_NEUTRAL,
              )}
            >
              <GhostOverlayIcon className="size-[25px] text-[var(--kb-lavender-deep)]" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              side="left"
              align="center"
              sideOffset={10}
              collisionPadding={12}
              className="z-[var(--z-popover)] w-[240px] kb-popover-motion rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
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

      </>}
      <Popover.Root open={expanded} onOpenChange={onExpandedChange}>
        <Popover.Trigger asChild>
          <button type="button" {...KITTY_PRESS_POINTERS} aria-label="Cài đặt" aria-expanded={expanded}
            className={cn(TOOL_DISC, expanded || hasSecondaryActive
              ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/90 text-[var(--kb-ink-deep)]" : TOOL_NEUTRAL)}>
            <BoothSettingsIcon className="size-[23px]" />
            {hasSecondaryActive && !expanded && <span aria-hidden="true" className="absolute top-0.5 right-0.5 size-2.5 rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)]" />}
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content side="left" align="end" sideOffset={10} collisionPadding={12}
            className="z-[var(--z-popover)] w-[228px] kb-popover-motion rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-soft)] outline-none">
            <p className="mb-2 px-1 text-[11px] font-black text-[var(--kb-ink-soft)]">Cài đặt buồng chụp</p>
            <div className="grid grid-cols-2 gap-1.5">
              <ToolButton showLabel label="Lưới 3×3" active={toolbar.gridEnabled} icon={<GridOverlayIcon className="size-[18px]" />} onClick={onToggleGrid} />
              <ToolButton showLabel label="Lật gương" active={toolbar.mirror} icon={<MirrorFlipIcon className="size-[18px]" />} onClick={onToggleMirror} />
              <ToolButton showLabel label={isRecording ? "Dừng BTS" : "Quay BTS"} danger={isRecording}
                disabled={!canRecordVideo || !cameraReady} icon={<RecordVideoIcon className="size-[18px]" />} onClick={onToggleRecord} />
              <ToolButton showLabel label="Nguồn camera" icon={<CameraSourceIcon className="size-[18px]" />}
                onClick={() => { onExpandedChange(false); onOpenCameraSource(); }} />
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </aside>
  );
}
