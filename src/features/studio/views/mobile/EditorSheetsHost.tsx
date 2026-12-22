"use client";

import { kittyToast } from "@/components/ui/KittyToast";
import type { EditorToolTab } from "../../core/editor-types";
import type { StudioFrame } from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorDateStampSheet } from "./EditorDateStampSheet";
import { deleteEditorLayerWithUndo } from "./editor-stage-undo";
import { EditorExportReadySheet } from "./EditorExportReadySheet";
import { EditorFilterSheet } from "./EditorFilterSheet";
import { EditorFrameSheet } from "./EditorFrameSheet";
import { EditorSlotsSheet } from "./EditorSlotsSheet";
import { EditorStickerSheet } from "./EditorStickerSheet";
import { EditorTextSheet } from "./EditorTextSheet";

interface EditorSheetsHostProps {
  activeTab: EditorToolTab | null;
  onCloseTab: () => void;
  exportOpen: boolean;
  onExportOpenChange: (open: boolean) => void;
  catalog: UseStudioCatalogResult;
  stickerCatalog: UseStickerCatalogResult;
  assets: EditorAssetsState;
  onBackToCapture: () => void;
}

export function EditorSheetsHost({
  activeTab,
  onCloseTab,
  exportOpen,
  onExportOpenChange,
  catalog,
  stickerCatalog,
  assets,
  onBackToCapture,
}: EditorSheetsHostProps) {
  const studio = useStudioStore();
  const editor = useEditorStore();

  const selectedSlotIndex =
    editor.selectedTarget?.kind === "slot" ? editor.selectedTarget.slotIndex : 0;
  const selectedTextId =
    editor.selectedTarget?.kind === "text" ? editor.selectedTarget.id : null;
  const samplePhotoUrl = studio.shots[0]?.objectUrl ?? null;

  const handleSelectFrame = (frame: StudioFrame) => {
    studio.setActiveFrame(frame, false);
    editor.syncSlotsWithShots(frame.slots.length, studio.shots);
    kittyToast.success({
      id: "editor-frame-picked",
      title: `Đã đổi khung "${frame.name}"`,
    });
  };

  return (
    <>
      <EditorFrameSheet
        open={activeTab === "frame"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        catalog={catalog}
        activeFrame={studio.activeFrame}
        basicBg={editor.basicBg}
        onSelectFrame={handleSelectFrame}
        onChangeBasicBg={editor.setBasicBg}
      />

      <EditorSlotsSheet
        open={activeTab === "slots"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        activeFrame={studio.activeFrame}
        shots={studio.shots}
        slotAssignments={editor.slotAssignments}
        slotTransforms={editor.slotTransforms}
        selectedSlotIndex={selectedSlotIndex}
        onSelectSlot={(slotIndex) =>
          editor.setSelectedTarget({ kind: "slot", slotIndex })
        }
        onAssignShot={editor.assignShotToSlot}
        onSwapSlots={editor.swapSlots}
        onUpdateTransform={editor.updateSlotTransform}
        onResetTransform={editor.resetSlotTransform}
      />

      <EditorFilterSheet
        open={activeTab === "filter"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        activeFilterId={editor.activeFilterId}
        filterIntensity={editor.filterIntensity}
        samplePhotoUrl={samplePhotoUrl}
        onSelectFilter={editor.setFilter}
        onChangeIntensity={editor.setFilterIntensity}
      />

      <EditorTextSheet
        open={activeTab === "text"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        textLayers={editor.textLayers}
        selectedTextId={selectedTextId}
        onSelectText={(id) => editor.setSelectedTarget({ kind: "text", id })}
        onAddText={() => {
          editor.addTextLayer();
          kittyToast.success({
            id: "text-added",
            title: "Đã thêm lớp chữ tiếng Việt",
          });
        }}
        onUpdateText={editor.updateTextLayer}
        onDeleteText={(id) => deleteEditorLayerWithUndo("text", id)}
      />

      <EditorStickerSheet
        open={activeTab === "sticker"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        stickerCatalog={stickerCatalog}
        activeStickers={editor.stickerLayers}
        onAddSticker={(item) => {
          editor.addStickerLayer(item);
          kittyToast.success({
            id: "sticker-added",
            title: `Đã dán sticker "${item.name}"`,
          });
        }}
        onDeleteSticker={(id) => deleteEditorLayerWithUndo("sticker", id)}
      />

      <EditorDateStampSheet
        open={activeTab === "date"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        dateStamp={editor.dateStamp}
        onUpdateDateStamp={editor.updateDateStamp}
      />

      <EditorExportReadySheet
        open={exportOpen}
        onOpenChange={onExportOpenChange}
        activeFrame={studio.activeFrame}
        assets={assets}
        recordedClip={studio.recordedClip}
        onBackToCapture={onBackToCapture}
      />
    </>
  );
}
