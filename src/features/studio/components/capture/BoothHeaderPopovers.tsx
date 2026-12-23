"use client";

import * as Popover from "@radix-ui/react-popover";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { PoseGuideIcon } from "@/components/icons/PoseGuideIcon";
import type { Booth } from "../../hooks/useCaptureBooth";
import { BoothSettingsContent } from "./BoothSettingsContent";
import { FlowLayoutContent } from "./FlowLayoutContent";
import { PosePickerContent } from "./PosePickerContent";

const POPOVER_CARD_CLASS =
  "kb-scroll-contain z-[var(--z-popover)] max-h-[min(76dvh,560px)] w-[356px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-y-auto rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-bento)] outline-none";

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
          <LayoutModeIcon className="size-4" />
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
          sideOffset={10}
          collisionPadding={16}
          className={POPOVER_CARD_CLASS}
        >
          <div className="mb-3">
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Bố cục & Chụp thêm
            </p>
            <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
              Chọn khổ ảnh chụp trước, có thể đổi khung ở bước chỉnh sửa.
            </p>
          </div>
          <FlowLayoutContent
            layoutPreset={b.store.layoutPreset}
            shootExtra={b.store.shootExtra}
            poseGuide={b.store.toolbar.poseGuide}
            onSelectLayout={(preset) => {
              b.store.setFlowMode("shoot-first");
              b.files.syncFrameQueryParam(null);
              b.store.setLayoutPreset(preset);
            }}
            onToggleShootExtra={(enabled) => b.store.setShootExtra(enabled)}
            onSelectPoseGuide={(poseGuide) => b.store.updateToolbar({ poseGuide })}
          />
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
          <PoseGuideIcon className="size-4" />
          <span>Tạo dáng</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={10}
          collisionPadding={16}
          className="kb-scroll-contain z-[var(--z-popover)] max-h-[min(76dvh,560px)] w-[430px] animate-[kb-modal-card-in_180ms_var(--kb-ease-snappy)] overflow-y-auto rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-bento)] outline-none"
        >
          <div className="mb-3">
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Gợi ý tạo dáng
            </p>
            <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
              Chọn ảnh mẫu thật để hiện gọn ở góc camera, bấm vào thẻ để phóng to.
            </p>
          </div>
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
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function SettingsHeaderPopover({ booth: b }: { booth: Booth }) {
  return (
    <Popover.Root
      open={b.panel === "tools"}
      onOpenChange={(next) => b.open(next ? "tools" : null)}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={b.panel === "tools"}
        >
          <BoothSettingsIcon className="size-4" />
          <span>Cài đặt</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={16}
          className={POPOVER_CARD_CLASS}
        >
          <div className="mb-2.5">
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Cài đặt buồng chụp
            </p>
            <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
              Tùy chỉnh tự động chụp, quay BTS và thước căn khung.
            </p>
          </div>
          <BoothSettingsContent booth={b} onClose={() => b.open(null)} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
