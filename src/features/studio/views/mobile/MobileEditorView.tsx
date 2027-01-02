"use client";

import "./editor.css";
import { useEffect, useState } from "react";
import { boothPrint } from "../../core/booth-layout";
import { canPrintEditorSession } from "../../core/export-engine";
import type { EditorToolTab } from "../../core/editor-types";
import { countActiveAccessories } from "../../core/face-ar-types";
import { useEditorAssets } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useSharedStickerCatalog, useSharedStudioCatalog } from "../../hooks/StudioCatalogProvider";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorLiveStage } from "./EditorLiveStage";
import { EditorSheetsHost } from "./EditorSheetsHost";
import { EditorToolDock } from "./EditorToolDock";
import { EditorTopBar } from "./EditorTopBar";
import { StudioErrorBoundary } from "./StudioErrorBoundary";

function MobileEditorContent() {
  const [activeTab, setActiveTab] = useState<EditorToolTab | null>(null);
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
  const setActiveFrame = studio.setActiveFrame;

  // Ensure Mobile Editor always has a printable paper frame when entering from shoot-first flow
  useEffect(() => {
    if (!studio.activeFrame) {
      setActiveFrame(boothPrint(studio.layoutPreset), false);
    }
  }, [setActiveFrame, studio.activeFrame, studio.layoutPreset]);

  // Keep slot assignments synchronized when frame changes or new shots arrive
  useEffect(() => {
    if (slotCount > 0) {
      syncSlotsWithShots(slotCount, studio.shots);
    }
  }, [slotCount, studio.shots, syncSlotsWithShots]);

  const handleBackToCapture = () => {
    setActiveTab(null);
    setExportOpen(false);
    studio.setStudioStep("capture");
  };

  const canPrint = canPrintEditorSession({
    activeFrame: studio.activeFrame,
    frameImage: assets.frameImage,
    frameLoading: assets.frameLoading,
    frameCorsError: assets.frameCorsError,
    shots: studio.shots,
    slotAssignments: editor.slotAssignments,
  });

  return (
    <div data-tool-open={activeTab ?? undefined} className="kb-mobile-edit flex h-full w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <EditorTopBar
        activeFrame={studio.activeFrame}
        shotCount={studio.shots.length}
        onBackToCapture={handleBackToCapture}
      />

      <EditorLiveStage
        activeFrame={studio.activeFrame}
        assets={assets}
        onQuickOpenSlots={() => setActiveTab("slots")}
        onShootMore={() => {
          setActiveTab(null);
          setExportOpen(false);
          studio.prepareShootMore(slotCount);
        }}
      />

      <EditorToolDock
        canPrint={canPrint}
        onOpenExport={() => {
          if (canPrint) setExportOpen(true);
        }}
        activeTab={activeTab}
        onSelectTab={(tab) => {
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
          setActiveTab(tab);
        }}
        hasFilter={
          editor.activeFilterId !== "original" && editor.filterIntensity > 0
        }
        hasFaceEffect={studio.shots.some(
          (s) => Boolean(s.faceAr?.effectSlug && s.faceAr.effectIntensity > 0),
        )}
        faceAccessoryCount={studio.shots.reduce(
          (max, s) => Math.max(max, countActiveAccessories(s.faceAr?.accessories)),
          0,
        )}
        textCount={editor.textLayers.length}
        stickerCount={editor.stickerLayers.length}
        dateStampEnabled={editor.dateStamp.enabled}
      />

      <EditorSheetsHost
        activeTab={activeTab}
        onCloseTab={() => setActiveTab(null)}
        exportOpen={exportOpen}
        onExportOpenChange={setExportOpen}
        catalog={catalog}
        stickerCatalog={stickerCatalog}
        assets={assets}
        onBackToCapture={handleBackToCapture}
      />
    </div>
  );
}

export function MobileEditorView() {
  return (
    <StudioErrorBoundary>
      <MobileEditorContent />
    </StudioErrorBoundary>
  );
}
