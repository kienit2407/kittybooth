"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useEffect, useState } from "react";
import { EditorAccessoryTabIcon } from "@/components/icons/EditorAccessoryTabIcon";
import { EditorDateTabIcon } from "@/components/icons/EditorDateTabIcon";
import { EditorEffectTabIcon } from "@/components/icons/EditorEffectTabIcon";
import { EditorFilterTabIcon } from "@/components/icons/EditorFilterTabIcon";
import { EditorFrameTabIcon } from "@/components/icons/EditorFrameTabIcon";
import { EditorSlotsTabIcon } from "@/components/icons/EditorSlotsTabIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittyTabContentFade, KittyTabIndicator, KittyTabMotionGroup } from "@/components/ui/KittyTabMotion";
import { COLOR_FILTER_PRESETS } from "../../core/color-filters";
import { canPrintEditorSession } from "../../core/export-engine";
import type { EditorToolTab } from "../../core/editor-types";
import type { StudioFrame } from "../../core/studio-types";
import { useEditorAssets } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useSharedStickerCatalog, useSharedStudioCatalog } from "../../hooks/StudioCatalogProvider";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorLiveStage } from "../mobile/EditorLiveStage";
import { FairyLightGarland, StudioBackdropAccents } from "./DesktopBoothDecor";
import { DesktopEditorTools } from "./DesktopEditorTools";
import { DesktopEditorTopBar } from "./DesktopEditorTopBar";
import { DesktopExportDialog } from "./DesktopExportDialog";

const TABS: ReadonlyArray<{
  id: EditorToolTab;
  label: string;
  hint: string;
  colorVar: string;
  Icon: typeof EditorFrameTabIcon;
}> = [
  { id: "frame", label: "Khung", hint: "Đổi khung hoặc màu viền Basic", colorVar: "var(--kb-strawberry)", Icon: EditorFrameTabIcon },
  { id: "slots", label: "Ô ảnh", hint: "Thay ảnh, phóng to & xoay từng ô", colorVar: "var(--kb-peach-deep)", Icon: EditorSlotsTabIcon },
  { id: "filter", label: "Bộ lọc", hint: "14 màu film Hàn Quốc & độ phủ", colorVar: "var(--kb-mint)", Icon: EditorFilterTabIcon },
  { id: "effect", label: "Hiệu ứng", hint: "Biến hóa gương mặt hài hước & dễ thương", colorVar: "var(--kb-strawberry)", Icon: EditorEffectTabIcon },
  { id: "accessory", label: "Phụ kiện", hint: "Đeo nón, kính, khăn 3D & má hồng tự nhiên", colorVar: "var(--kb-lavender-deep)", Icon: EditorAccessoryTabIcon },
  { id: "text", label: "Chữ", hint: "32 phông chữ tiếng Việt xinh xắn", colorVar: "var(--kb-sky)", Icon: EditorTextTabIcon },
  { id: "sticker", label: "Nhãn", hint: "48 nhãn dán mèo kéo thả tự do", colorVar: "var(--kb-lavender)", Icon: EditorStickerTabIcon },
  { id: "date", label: "Ngày", hint: "Đóng dấu ngày chụp kỷ niệm", colorVar: "var(--kb-butter-deep)", Icon: EditorDateTabIcon },
];

export function DesktopEditorView() {
  const [activeTab, setActiveTab] = useState<EditorToolTab>("frame");
  const [exportOpen, setExportOpen] = useState(false);

  const studio = useStudioStore();
  const editor = useEditorStore();
  const catalog = useSharedStudioCatalog();
  const stickerCatalog = useSharedStickerCatalog();
  const activateStickers = stickerCatalog.activate;
  useEffect(() => {
    if (activeTab === "sticker") activateStickers();
  }, [activeTab, activateStickers]);

  const assets = useEditorAssets({
    activeFrame: studio.activeFrame,
    shots: studio.shots,
    stickerLayers: editor.stickerLayers,
    textLayers: editor.textLayers,
  });

  const slotCount = studio.activeFrame?.slots.length ?? 0;
  const syncSlotsWithShots = editor.syncSlotsWithShots;

  useEffect(() => {
    if (slotCount > 0) {
      syncSlotsWithShots(slotCount, studio.shots);
    }
  }, [slotCount, studio.shots, syncSlotsWithShots]);

  // Auto-sync right tool panel when user clicks a text, sticker, or date stamp directly on stage
  useEffect(() => {
    if (editor.selectedTarget?.kind === "text") {
      setActiveTab("text");
    } else if (editor.selectedTarget?.kind === "sticker") {
      setActiveTab("sticker");
    } else if (editor.selectedTarget?.kind === "date") {
      setActiveTab("date");
    }
  }, [editor.selectedTarget]);

  // Desktop keyboard shortcut: Esc clears selection when no dialog/IME/input is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Escape" || e.isComposing || exportOpen) return;
      if (document.querySelector('[role="dialog"]')) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        target.blur();
        return;
      }

      useEditorStore.getState().setSelectedTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exportOpen]);

  const handleBackToCapture = () => {
    setExportOpen(false);
    studio.setStudioStep("capture");
  };

  const handleSelectFrame = (frame: StudioFrame) => {
    studio.setActiveFrame(frame, false);
    editor.syncSlotsWithShots(frame.slots.length, studio.shots);
  };

  const activeFilterLabel =
    COLOR_FILTER_PRESETS.find((f) => f.id === editor.activeFilterId)?.label ??
    "Nguyên bản";
  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0]!;
  const canPrint = canPrintEditorSession({
    activeFrame: studio.activeFrame,
    frameImage: assets.frameImage,
    frameLoading: assets.frameLoading,
    frameCorsError: assets.frameCorsError,
    shots: studio.shots,
    slotAssignments: editor.slotAssignments,
  });

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <StudioBackdropAccents />
      <DesktopEditorTopBar
        activeFrame={studio.activeFrame}
        shotCount={studio.shots.length}
        canPrint={canPrint}
        onBackToCapture={handleBackToCapture}
        onOpenExport={() => {
          if (canPrint) setExportOpen(true);
        }}
      />

      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <div className="relative flex min-w-0 flex-1 flex-col pb-3">
          <FairyLightGarland />
          <EditorLiveStage
            activeFrame={studio.activeFrame}
            assets={assets}
            onQuickOpenSlots={() => setActiveTab("slots")}
            onShootMore={() => {
              setExportOpen(false);
              studio.prepareShootMore(slotCount);
            }}
          />
          <div className="flex shrink-0 justify-center px-4">
            <p className="inline-flex items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/90 px-3.5 py-1 text-xs font-extrabold text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line)]">
              <span>{activeFilterLabel}</span>
              {editor.textLayers.length > 0 && ` · ${editor.textLayers.length} chữ`}
              {editor.stickerLayers.length > 0 && ` · ${editor.stickerLayers.length} nhãn`}
              {editor.dateStamp.enabled && ` · ${editor.dateStamp.dateText}`}
            </p>
          </div>
        </div>
        <Tabs.Root
          value={activeTab}
          orientation="vertical"
          onValueChange={(tab) => {
            if (
              tab !== "slots" &&
              tab !== "effect" &&
              tab !== "accessory" &&
              editor.selectedTarget?.kind === "slot"
            ) {
              editor.setSelectedTarget(null);
            } else if (
              (tab === "effect" || tab === "accessory") &&
              editor.selectedTarget?.kind !== "slot"
            ) {
              editor.setSelectedTarget({ kind: "slot", slotIndex: 0 });
            }
            setActiveTab(tab as EditorToolTab);
          }}
          className="z-10 flex w-[clamp(528px,44vw,680px)] shrink-0 border-l-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] shadow-[-12px_0_32px_-24px_rgba(47,38,35,0.22)]"
        >
          <KittyTabMotionGroup>
          <Tabs.List
            aria-label="Công cụ chỉnh ảnh"
            className="kb-scroll-contain isolate flex w-[96px] shrink-0 flex-col gap-2 overflow-y-auto border-r border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 py-3"
          >
            {TABS.map(({ id, label, colorVar, Icon }) => {
              const isActive = activeTab === id;
              return (
                <Tabs.Trigger
                  key={id}
                  value={id}
                  style={{
                    ["--ni-main" as string]: isActive ? "var(--kb-ink-deep)" : colorVar,
                    ["--ni-cut" as string]: isActive ? "var(--kb-butter)" : "var(--kb-surface-card)",
                  }}
                  className="kb-hover-icon-btn group relative flex min-h-[58px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--kb-radius-tile)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[12px] font-extrabold text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-ink-line-strong)] transition-all hover:-translate-y-0.5 hover:bg-[var(--kb-paper-grid)] active:translate-y-[2px] data-[state=active]:text-[var(--kb-butter-fg)]"
                >
                  {isActive && <KittyTabIndicator className="inset-[-1.5px] rounded-[var(--kb-radius-tile)] border-[1.5px] border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] shadow-[0_3px_0_var(--kb-butter-deep)]" />}
                  <Icon className="relative z-10 size-6" />
                  <span className="relative z-10">{label}</span>
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>
          </KittyTabMotionGroup>
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--kb-surface-card)]">
            <div
              className="relative flex shrink-0 items-center gap-2.5 overflow-hidden border-b border-[var(--kb-ink-line)] px-5 py-3"
              style={{
                background:
                  "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-peach-soft) 65%, var(--kb-strawberry-soft) 100%)",
              }}
            >
              <DriftingCloudLayer
                variant="banner"
                speed={28}
                delay={-7}
                opacityClassName="opacity-60"
              />
              <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/90">
                <KittyMascot expression="happy" size={28} animate />
              </span>
              <div className="relative z-10 min-w-0">
                <p className="font-[family-name:var(--font-display)] text-sm leading-tight font-extrabold text-[var(--kb-ink-deep)]">
                  {currentTabMeta.label}.
                </p>
                <p className="truncate text-[11.5px] font-bold text-[var(--kb-ink)]">
                  {currentTabMeta.hint}
                </p>
              </div>
            </div>

            <Tabs.Content key={activeTab} value={activeTab} className="kb-scroll-contain min-w-0 flex-1 overflow-y-auto p-5">
              <KittyTabContentFade>
              <DesktopEditorTools
                tab={activeTab}
                catalog={catalog}
                stickerCatalog={stickerCatalog}
                onSelectFrame={handleSelectFrame}
              />
              </KittyTabContentFade>
            </Tabs.Content>
          </div>
        </Tabs.Root>
      </div>

      <DesktopExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        activeFrame={studio.activeFrame}
        assets={assets}
        recordedClip={studio.recordedClip}
        onBackToCapture={handleBackToCapture}
      />
    </div>
  );
}
