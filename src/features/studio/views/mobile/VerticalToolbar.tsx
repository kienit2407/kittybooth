"use client";

import "@/components/ui/overlay-motion.css";

import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { CameraSourceIcon } from "@/components/icons/CameraSourceIcon";
import { ExpandToolbarIcon } from "@/components/icons/ExpandToolbarIcon";
import { FaceAccessoryIcon } from "@/components/icons/FaceAccessoryIcon";
import { FaceEffectIcon } from "@/components/icons/FaceEffectIcon";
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
import { KITTY_PRESS_POINTERS, KITTY_PRESS_TRANSITION } from "@/components/ui/kitty-press";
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
  hasEffectActive: boolean;
  activeAccessoryCount: number;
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
  onOpenEffects: () => void;
  onOpenAccessories: () => void;
  onOpenPosePicker: () => void;
  onToggleGhost: () => void;
  onChangeGhostOpacity?: (opacity: number) => void;
}

const TOOL_DISC = cn(
  "kb-hover-icon-btn relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] p-1 shadow-xs backdrop-blur-md motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:shadow-none disabled:opacity-45",
  KITTY_PRESS_TRANSITION,
);
const TOOL_NEUTRAL =
  "border-[var(--kb-surface-card)]/85 bg-[var(--kb-surface-card)]/78 text-[var(--kb-ink-deep)]";
const LABEL_PILL =
  "pointer-events-none whitespace-nowrap rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/68 px-2.5 py-1 text-[11px] leading-none font-extrabold text-[var(--kb-surface-card)] backdrop-blur-sm shadow-xs";

function ToolbarRow({
  label,
  expanded,
  children,
}: {
  label: string;
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      {expanded && <span className={LABEL_PILL}>{label}</span>}
      {children}
    </div>
  );
}

function ToolDiscButton({
  label,
  active = false,
  disabled = false,
  badge,
  icon,
  onClick,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  badge?: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      {...KITTY_PRESS_POINTERS}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        TOOL_DISC,
        active
          ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/94 text-[var(--kb-ink-deep)]"
          : TOOL_NEUTRAL,
      )}
    >
      {badge && (
        <span className="kb-tabular absolute -top-0.5 -right-0.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-1.5 py-0.5 text-[8.5px] leading-none font-black text-[var(--kb-ink-deep)] shadow-xs">
          {badge}
        </span>
      )}
      {icon}
    </button>
  );
}

function SettingsGridButton({
  label,
  active = false,
  disabled = false,
  danger = false,
  icon,
  onClick,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      {...KITTY_PRESS_POINTERS}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "kb-hover-icon-btn flex min-h-11 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-control)] border px-2 py-1.5 text-center motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px] disabled:opacity-45",
        KITTY_PRESS_TRANSITION,
        danger
          ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)]"
          : active
            ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/92 text-[var(--kb-ink-deep)]"
            : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
      )}
    >
      {icon}
      <span className="w-full truncate text-[10px] leading-tight font-extrabold">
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
  hasEffectActive,
  activeAccessoryCount,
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
  onOpenEffects,
  onOpenAccessories,
  onOpenPosePicker,
  onToggleGhost,
  onChangeGhostOpacity,
}: VerticalToolbarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const reduced = useReducedMotion();

  const timerBadge =
    toolbar.timerSeconds > 0 ? `${toolbar.timerSeconds}s` : "Tắt";
  const hasSecondaryActive =
    hasBeautyActive ||
    toolbar.poseGuide !== "off" ||
    toolbar.gridEnabled ||
    isRecording;

  return (
    <aside
      aria-label="Thanh công cụ chụp ảnh"
      className="absolute top-3 right-3 z-[var(--z-header)] flex flex-col items-end gap-1.5"
    >
      {cameraReady && (
        <>
          <ToolbarRow label="Lật cam" expanded={expanded}>
            <ToolDiscButton
              label="Lật cam"
              disabled={!canFlipCamera}
              icon={
                <FlipCameraIcon className="size-[24px] text-[var(--kb-mint-deep)]" />
              }
              onClick={onFlipCamera}
            />
          </ToolbarRow>

          <ToolbarRow label="Hẹn giờ" expanded={expanded}>
            <ToolDiscButton
              label="Hẹn giờ"
              active={toolbar.timerSeconds > 0}
              badge={timerBadge}
              icon={<TimerCountdownIcon className="size-[22px]" />}
              onClick={onCycleTimer}
            />
          </ToolbarRow>

          <ToolbarRow label="Đèn sáng" expanded={expanded}>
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
                  className="kb-popover-motion z-[var(--z-popover)] w-[256px] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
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
          </ToolbarRow>

          <ToolbarRow label="Hiệu ứng" expanded={expanded}>
            <ToolDiscButton
              label="Hiệu ứng"
              active={hasEffectActive}
              icon={<FaceEffectIcon className="size-[23px]" />}
              onClick={onOpenEffects}
            />
          </ToolbarRow>

          <ToolbarRow label="Phụ kiện" expanded={expanded}>
            <ToolDiscButton
              label="Phụ kiện"
              active={activeAccessoryCount > 0}
              badge={
                activeAccessoryCount > 0 ? String(activeAccessoryCount) : undefined
              }
              icon={<FaceAccessoryIcon className="size-[23px]" />}
              onClick={onOpenAccessories}
            />
          </ToolbarRow>
        </>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-end gap-1.5"
          >
            {cameraReady && (
              <>
                <ToolbarRow label="Làm đẹp" expanded>
                  <ToolDiscButton
                    label="Làm đẹp"
                    active={hasBeautyActive}
                    icon={<BeautySparkleIcon className="size-[23px]" />}
                    onClick={onOpenBeauty}
                  />
                </ToolbarRow>

                <ToolbarRow label="Tạo dáng" expanded>
                  <ToolDiscButton
                    label="Tạo dáng"
                    active={toolbar.poseGuide !== "off"}
                    icon={<PoseGuideIcon className="size-6" />}
                    onClick={onOpenPosePicker}
                  />
                </ToolbarRow>

                {flowMode === "frame-first" && (
                  <ToolbarRow label="Khung mờ" expanded>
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
                          <GhostOverlayIcon className="size-[24px] text-[var(--kb-lavender-deep)]" />
                        </button>
                      </Popover.Trigger>
                      <Popover.Portal>
                        <Popover.Content
                          side="left"
                          align="center"
                          sideOffset={10}
                          collisionPadding={12}
                          className="kb-popover-motion z-[var(--z-popover)] w-[240px] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-soft)] outline-none"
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
                            {toolbar.ghostOverlayEnabled &&
                              onChangeGhostOpacity && (
                                <KittySlider
                                  label="Độ rõ khung"
                                  min={20}
                                  max={90}
                                  step={5}
                                  value={Math.round(toolbar.ghostOpacity * 100)}
                                  tone="strawberry"
                                  onValueChange={(val) =>
                                    onChangeGhostOpacity(val / 100)
                                  }
                                />
                              )}
                          </div>
                        </Popover.Content>
                      </Popover.Portal>
                    </Popover.Root>
                  </ToolbarRow>
                )}
              </>
            )}

            <ToolbarRow label="Cài đặt" expanded>
              <Popover.Root open={settingsOpen} onOpenChange={setSettingsOpen}>
                <Popover.Trigger asChild>
                  <button
                    type="button"
                    {...KITTY_PRESS_POINTERS}
                    aria-label="Cài đặt buồng chụp"
                    aria-expanded={settingsOpen}
                    className={cn(
                      TOOL_DISC,
                      settingsOpen || toolbar.gridEnabled || isRecording
                        ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/90 text-[var(--kb-ink-deep)]"
                        : TOOL_NEUTRAL,
                    )}
                  >
                    <BoothSettingsIcon className="size-[22px]" />
                  </button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    side="left"
                    align="end"
                    sideOffset={10}
                    collisionPadding={12}
                    className="kb-popover-motion z-[var(--z-popover)] w-[228px] rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-soft)] outline-none"
                  >
                    <p className="mb-2 px-1 text-[11px] font-black text-[var(--kb-ink-soft)]">
                      Cài đặt buồng chụp
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <SettingsGridButton
                        label="Lưới 3×3"
                        active={toolbar.gridEnabled}
                        icon={<GridOverlayIcon className="size-[18px]" />}
                        onClick={onToggleGrid}
                      />
                      <SettingsGridButton
                        label="Lật gương"
                        active={toolbar.mirror}
                        icon={<MirrorFlipIcon className="size-[18px]" />}
                        onClick={onToggleMirror}
                      />
                      <SettingsGridButton
                        label={isRecording ? "Dừng BTS" : "Quay BTS"}
                        danger={isRecording}
                        disabled={!canRecordVideo || !cameraReady}
                        icon={<RecordVideoIcon className="size-[18px]" />}
                        onClick={onToggleRecord}
                      />
                      <SettingsGridButton
                        label="Nguồn camera"
                        icon={<CameraSourceIcon className="size-[18px]" />}
                        onClick={() => {
                          setSettingsOpen(false);
                          onExpandedChange(false);
                          onOpenCameraSource();
                        }}
                      />
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </ToolbarRow>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        {...KITTY_PRESS_POINTERS}
        aria-label={expanded ? "Thu gọn công cụ" : "Mở rộng công cụ"}
        aria-expanded={expanded}
        onClick={() => onExpandedChange(!expanded)}
        className={cn(
          "kb-hover-icon-btn relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] shadow-xs backdrop-blur-md motion-safe:[&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:translate-y-[2px]",
          KITTY_PRESS_TRANSITION,
          expanded
            ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)]/92 text-[var(--kb-ink-deep)]"
            : TOOL_NEUTRAL,
        )}
      >
        <ExpandToolbarIcon
          className={cn(
            "size-4 transition-transform duration-200",
            expanded && "rotate-180",
          )}
        />
        {!expanded && hasSecondaryActive && (
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 size-2.5 rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)]"
          />
        )}
      </button>
    </aside>
  );
}
