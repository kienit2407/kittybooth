"use client";

import { useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import { FILL_LIGHT_PRESETS } from "../../core/studio-types";
import type { Booth } from "../../hooks/useCaptureBooth";
import { CameraSourcePanel } from "./CameraSourcePanel";
import { BoothSettingsContent } from "./BoothSettingsContent";
import { FlowLayoutContent } from "./FlowLayoutContent";
import { PosePickerContent } from "./PosePickerContent";

const POPOVER_CARD_CLASS =
  "kb-scroll-contain z-[var(--z-popover)] max-h-[min(78dvh,580px)] w-[368px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-x-hidden overflow-y-auto rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0 shadow-[0_22px_44px_-20px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)] outline-none";

function PopoverHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
}) {
  return (
    <div
      className="relative flex items-start justify-between gap-2.5 overflow-hidden border-b border-[var(--kb-ink-line)]/70 px-4 pt-3.5 pb-3"
      style={{
        background:
          "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-peach-soft) 64%, var(--kb-strawberry-soft) 100%)",
      }}
    >
      <div className="relative z-[1] flex min-w-0 items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-surface-card)]/90 shadow-xs">
          <KittyMascot expression="peek" size={28} animate={false} />
        </span>
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)]">
            {title}
          </p>
          <p className="text-[11.5px] leading-snug font-bold text-[var(--kb-ink)]">
            {subtitle}
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-label={`Đóng ${title}`}
        onClick={onClose}
        className="relative z-[1] flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-colors hover:bg-[var(--kb-surface-card)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px]"
      >
        <CloseModalIcon className="size-3.5" />
      </button>
    </div>
  );
}

export function LayoutHeaderPopover({ booth: b }: { booth: Booth }) {
  return (
    <Popover.Root
      open={b.panel === "layout"}
      onOpenChange={(next) => b.open(next ? "layout" : null)}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={!b.frameFirst || b.panel === "layout"}
        >
          <LayoutModeIcon className="size-[22px] shrink-0" />
          <span>
            {b.frameFirst
              ? "Khổ ảnh"
              : `${b.store.layoutPreset.replace("x", "×")}${b.store.shootExtra ? " +2" : ""}`}
          </span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={12}
          collisionPadding={16}
          className={POPOVER_CARD_CLASS}
        >
          <PopoverHeader
            title="Bố cục & Chụp thêm."
            subtitle="Chọn khổ ảnh chụp trước, có thể đổi khung ở bước chỉnh sửa."
            onClose={() => b.open(null)}
          />
          <div className="p-4">
            <FlowLayoutContent
              layoutPreset={b.store.layoutPreset}
              shootExtra={b.store.shootExtra}
              onSelectLayout={(preset) => {
                b.store.setFlowMode("shoot-first");
                b.files.syncFrameQueryParam(null);
                b.store.setLayoutPreset(preset);
              }}
              onToggleShootExtra={(enabled) => b.store.setShootExtra(enabled)}
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function PoseHeaderPopover({ booth: b }: { booth: Booth }) {
  const active = b.store.toolbar.poseGuide !== "off";
  return (
    <Popover.Root
      open={b.panel === "pose"}
      onOpenChange={(next) => b.open(next ? "pose" : null)}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={active || b.panel === "pose"}
        >
          <PoseGuideIcon className="size-[22px] shrink-0" />
          <span>Tạo dáng</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={12}
          collisionPadding={16}
          className="kb-scroll-contain z-[var(--z-popover)] max-h-[min(78dvh,580px)] w-[440px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-x-hidden overflow-y-auto rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0 shadow-[0_22px_44px_-20px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)] outline-none"
        >
          <PopoverHeader
            title="Gợi ý tạo dáng."
            subtitle="Chọn ảnh mẫu thật để hiện gọn ở góc camera, bấm thẻ để phóng to."
            onClose={() => b.open(null)}
          />
          <div className="p-4">
            <PosePickerContent
              poseGuide={b.store.toolbar.poseGuide}
              selectedPoseId={b.store.selectedPoseId}
              gridClassName="grid-cols-3 gap-2"
              onSelectPose={(mode, poseId) => {
                b.store.selectPoseGuide(mode, poseId);
                b.open(null);
              }}
              onTurnOff={() => {
                b.store.selectPoseGuide("off");
                b.open(null);
              }}
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function FillLightHeaderPopover({ booth: b }: { booth: Booth }) {
  const { fillLightEnabled, fillLightWarmth, fillLightIntensity } = b.store.toolbar;
  return (
    <Popover.Root
      open={b.panel === "light"}
      onOpenChange={(next) => b.open(next ? "light" : null)}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={fillLightEnabled || b.panel === "light"}
        >
          <FillLightIcon className="size-[22px] shrink-0" />
          <span>Đèn sáng</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={12}
          collisionPadding={16}
          className="z-[var(--z-popover)] w-[328px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0 shadow-[0_22px_44px_-20px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)] outline-none"
        >
          <PopoverHeader
            title="Đèn trợ sáng màn hình."
            subtitle="Hắt ánh sáng dịu quanh gương giúp da sáng đều hơn."
            onClose={() => b.open(null)}
          />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2.5">
              <span className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Bật đèn trợ sáng
              </span>
              <KittySwitch
                checked={fillLightEnabled}
                onCheckedChange={(enabled) =>
                  b.store.updateToolbar({ fillLightEnabled: enabled })
                }
                ariaLabel="Bật hoặc tắt đèn trợ sáng màn hình"
              />
            </div>

            {fillLightEnabled && (
              <>
                <div className="space-y-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[var(--kb-ink-deep)]">
                    <span>Ấm</span>
                    <span className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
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
                      value={fillLightWarmth}
                      onChange={(e) =>
                        b.store.updateToolbar({
                          fillLightWarmth: Number(e.currentTarget.value),
                        })
                      }
                      className="kb-range block h-4 rounded-full border border-[var(--kb-ink-line-strong)]/60"
                      style={{
                        background:
                          "linear-gradient(90deg, #ffbe6b 0%, #ffffff 50%, #b8dbff 100%)",
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                    {FILL_LIGHT_PRESETS.map((preset) => {
                      const active = Math.abs(fillLightWarmth - preset.warmth) <= 12;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            b.store.updateToolbar({ fillLightWarmth: preset.warmth })
                          }
                          className={cn(
                            "min-h-8 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2 text-[11px] font-extrabold transition-colors",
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

                <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
                  <KittySlider
                    label="Độ sáng đèn"
                    min={50}
                    max={100}
                    step={5}
                    value={fillLightIntensity}
                    tone="butter"
                    onValueChange={(val) =>
                      b.store.updateToolbar({ fillLightIntensity: val })
                    }
                  />
                </div>
              </>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function GhostHeaderPopover({ booth: b }: { booth: Booth }) {
  const { ghostOverlayEnabled, ghostOpacity } = b.store.toolbar;
  return (
    <Popover.Root
      open={b.panel === "ghost"}
      onOpenChange={(next) => b.open(next ? "ghost" : null)}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={ghostOverlayEnabled || b.panel === "ghost"}
        >
          <GhostOverlayIcon className="size-[22px] shrink-0" />
          <span>Khung mờ</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={12}
          collisionPadding={16}
          className="z-[var(--z-popover)] w-[320px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0 shadow-[0_22px_44px_-20px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)] outline-none"
        >
          <PopoverHeader
            title="Lớp khung mờ (Idol)."
            subtitle="Căn góc mặt khớp với nhân vật trong khung."
            onClose={() => b.open(null)}
          />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2.5">
              <span className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Hiển thị khung mờ
              </span>
              <KittySwitch
                checked={ghostOverlayEnabled}
                onCheckedChange={(enabled) =>
                  b.store.updateToolbar({ ghostOverlayEnabled: enabled })
                }
                ariaLabel="Bật hoặc tắt lớp khung mờ"
              />
            </div>

            {ghostOverlayEnabled && (
              <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
                <KittySlider
                  label="Độ rõ khung mờ"
                  min={20}
                  max={90}
                  step={5}
                  value={Math.round(ghostOpacity * 100)}
                  tone="strawberry"
                  onValueChange={(val) =>
                    b.store.updateToolbar({ ghostOpacity: val / 100 })
                  }
                />
              </div>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function SettingsHeaderPopover({ booth: b }: { booth: Booth }) {
  const [sourceOpen, setSourceOpen] = useState(false);
  const settingsTriggerRef = useRef<HTMLButtonElement>(null);
  const openingSourceRef = useRef(false);
  const openCameraSource = () => {
    openingSourceRef.current = true;
    b.open(null);
    setSourceOpen(true);
  };
  const closeCameraSource = (open: boolean) => {
    setSourceOpen(open);
    if (!open) openingSourceRef.current = false;
  };

  return (
    <>
    <Popover.Root
      open={b.panel === "tools"}
      onOpenChange={(next) => b.open(next ? "tools" : null)}
    >
      <Popover.Trigger asChild>
        <button
          ref={settingsTriggerRef}
          type="button"
          disabled={b.locked}
          aria-pressed={b.panel === "tools"}
        >
          <BoothSettingsIcon className="size-[22px] shrink-0" />
          <span>Cài đặt</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={12}
          collisionPadding={16}
          className={POPOVER_CARD_CLASS}
          onCloseAutoFocus={(event) => {
            if (openingSourceRef.current) event.preventDefault();
          }}
        >
          <PopoverHeader
            title="Cài đặt buồng chụp."
            subtitle="Tùy chỉnh tự động chụp, quay BTS và lưới căn khung."
            onClose={() => b.open(null)}
          />
          <div className="p-4">
            <BoothSettingsContent booth={b} onClose={() => b.open(null)} onOpenCameraSource={openCameraSource} />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
    <KittyDialog open={sourceOpen} onOpenChange={closeCameraSource} title="Chọn nguồn camera"
      onCloseAutoFocus={(event) => {
        if (!settingsTriggerRef.current?.disabled) {
          event.preventDefault();
          settingsTriggerRef.current?.focus({ preventScroll: true });
        }
      }}>
      <CameraSourcePanel compact camera={b.camera} locked={b.cameraSourceLocked} onClose={() => closeCameraSource(false)} />
    </KittyDialog>
    </>
  );
}
