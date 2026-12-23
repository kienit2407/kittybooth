"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useEffect, useState } from "react";
import { EditorDateTabIcon } from "@/components/icons/EditorDateTabIcon";
import { EditorFilterTabIcon } from "@/components/icons/EditorFilterTabIcon";
import { EditorFrameTabIcon } from "@/components/icons/EditorFrameTabIcon";
import { EditorSlotsTabIcon } from "@/components/icons/EditorSlotsTabIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { COLOR_FILTER_PRESETS } from "../../core/color-filters";
import type { EditorToolTab } from "../../core/editor-types";
import type { StudioDeepLinkParams } from "../../core/studio-deeplink";
import type { StudioFrame } from "../../core/studio-types";
import { useEditorAssets } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useStickerCatalog } from "../../hooks/useStickerCatalog";
import { useStudioCatalog } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorLiveStage } from "../mobile/EditorLiveStage";
import { DesktopEditorTools } from "./DesktopEditorTools";
import { DesktopEditorTopBar } from "./DesktopEditorTopBar";
import { DesktopExportDialog } from "./DesktopExportDialog";

const TABS: ReadonlyArray<{
  id: EditorToolTab;
  label: string;
  colorVar: string;
  Icon: typeof EditorFrameTabIcon;
}> = [
  { id: "frame", label: "Khung", colorVar: "var(--kb-strawberry)", Icon: EditorFrameTabIcon },
  { id: "slots", label: "Ô ảnh", colorVar: "var(--kb-peach-deep)", Icon: EditorSlotsTabIcon },
  { id: "filter", label: "Bộ lọc", colorVar: "var(--kb-mint)", Icon: EditorFilterTabIcon },
  { id: "text", label: "Chữ", colorVar: "var(--kb-sky)", Icon: EditorTextTabIcon },
  { id: "sticker", label: "Nhãn", colorVar: "var(--kb-lavender)", Icon: EditorStickerTabIcon },
  { id: "date", label: "Ngày", colorVar: "var(--kb-butter-deep)", Icon: EditorDateTabIcon },
];

export function DesktopEditorView({
  initialDeepLink,
}: {
  initialDeepLink?: StudioDeepLinkParams | null;
}) {
  const [activeTab, setActiveTab] = useState<EditorToolTab>("frame");
  const [exportOpen, setExportOpen] = useState(false);

  const studio = useStudioStore();
  const editor = useEditorStore();
  const catalog = useStudioCatalog(initialDeepLink);
  const stickerCatalog = useStickerCatalog();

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

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <DesktopEditorTopBar
        activeFrame={studio.activeFrame}
        shotCount={studio.shots.length}
        canPrint={Boolean(assets.frameImage && !assets.frameLoading)}
        onBackToCapture={handleBackToCapture}
        onOpenExport={() => setExportOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col py-3">
          <EditorLiveStage
            activeFrame={studio.activeFrame}
            assets={assets}
            onQuickOpenSlots={() => setActiveTab("slots")}
            onShootMore={() => {
              setExportOpen(false);
              studio.prepareShootMore(slotCount);
            }}
          />
          <p className="shrink-0 text-center text-xs text-[var(--kb-ink-soft)]">
            {activeFilterLabel}
            {editor.textLayers.length > 0 && ` · ${editor.textLayers.length} chữ`}
            {editor.stickerLayers.length > 0 && ` · ${editor.stickerLayers.length} nhãn`}
            {editor.dateStamp.enabled && ` · ${editor.dateStamp.dateText}`}
          </p>
        </div>
        <Tabs.Root
          value={activeTab}
          orientation="vertical"
          onValueChange={(tab) => {
            if (tab !== "slots" && editor.selectedTarget?.kind === "slot") {
              editor.setSelectedTarget(null);
            }
            setActiveTab(tab as EditorToolTab);
          }}
          className="flex w-[clamp(432px,37vw,540px)] shrink-0 border-l border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)]"
        >
          <Tabs.List
            aria-label="Công cụ chỉnh ảnh"
            className="kb-scroll-contain flex w-[88px] shrink-0 flex-col gap-2 overflow-y-auto border-r border-[var(--kb-ink-line)] px-2 py-4"
          >
            {TABS.map(({ id, label, colorVar, Icon }) => {
              const isActive = activeTab === id;
              return (
                <Tabs.Trigger
                  key={id}
                  value={id}
                  style={{
                    ["--ni-main" as string]: isActive ? "var(--kb-ink-deep)" : colorVar,
                    ["--ni-cut" as string]: isActive ? "var(--kb-butter)" : "var(--kb-surface-studio-panel)",
                  }}
                  className="group flex min-h-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-control)] text-[13px] font-extrabold transition-all hover:bg-[var(--kb-paper-grid)] active:translate-y-[2px] data-[state=active]:bg-[var(--kb-butter)] data-[state=active]:text-[var(--kb-butter-fg)] data-[state=active]:shadow-[0_3px_0_var(--kb-butter-deep)]"
                >
                  <Icon className="size-6" />
                  {label}
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>
          <Tabs.Content key={activeTab} value={activeTab} className="kb-scroll-contain min-w-0 flex-1 overflow-y-auto p-5">
            <DesktopEditorTools
              tab={activeTab}
              catalog={catalog}
              stickerCatalog={stickerCatalog}
              onSelectFrame={handleSelectFrame}
            />
          </Tabs.Content>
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
