"use client";

import type { EditorToolTab } from "../../core/editor-types";
import type { StudioFrame } from "../../core/studio-types";
import { useEditorStore } from "../../hooks/useEditorStore";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { deleteEditorLayerWithUndo } from "../mobile/editor-stage-undo";
import {
  DesktopStickerPanel,
  DesktopTextPanel,
} from "./DesktopEditorDecorPanels";
import {
  DesktopFilterPanel,
  DesktopSlotsPanel,
} from "./DesktopCropFilterPanels";
import { DesktopFramePanel } from "./DesktopEditorFrameFilterPanels";
import { DesktopDateStampPanel } from "./DesktopDateStampPanel";

export function DesktopEditorTools({
  tab,
  catalog,
  stickerCatalog,
  onSelectFrame,
}: {
  tab: EditorToolTab;
  catalog: UseStudioCatalogResult;
  stickerCatalog: UseStickerCatalogResult;
  onSelectFrame: (frame: StudioFrame) => void;
}) {
  const studio = useStudioStore();
  const editor = useEditorStore();
  const selectedSlotIndex =
    editor.selectedTarget?.kind === "slot" ? editor.selectedTarget.slotIndex : 0;
  const selectedTextId =
    editor.selectedTarget?.kind === "text" ? editor.selectedTarget.id : null;

  return (
    <>
      {tab === "frame" && (
        <DesktopFramePanel
          catalog={catalog}
          activeFrame={studio.activeFrame}
          basicBg={editor.basicBg}
          onSelectFrame={onSelectFrame}
          onChangeBasicBg={editor.setBasicBg}
        />
      )}
      {tab === "slots" && (
        <DesktopSlotsPanel
          activeFrame={studio.activeFrame}
          shots={studio.shots}
          slotAssignments={editor.slotAssignments}
          slotTransforms={editor.slotTransforms}
          selectedSlotIndex={selectedSlotIndex}
          onSelectSlot={(idx) =>
            editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
          }
          onAssignShot={editor.assignShotToSlot}
          onSwapSlots={editor.swapSlots}
          onUpdateTransform={editor.updateSlotTransform}
          onResetTransform={editor.resetSlotTransform}
        />
      )}
      {tab === "filter" && (
        <DesktopFilterPanel
          activeFilterId={editor.activeFilterId}
          filterIntensity={editor.filterIntensity}
          samplePhotoUrl={studio.shots[0]?.objectUrl ?? null}
          onSelectFilter={editor.setFilter}
          onChangeIntensity={editor.setFilterIntensity}
        />
      )}
      {tab === "text" && (
        <DesktopTextPanel
          textLayers={editor.textLayers}
          selectedTextId={selectedTextId}
          onSelectText={(id) =>
            editor.setSelectedTarget({ kind: "text", id })
          }
          onAddText={() => editor.addTextLayer()}
          onUpdateText={editor.updateTextLayer}
          onDeleteText={(id) => deleteEditorLayerWithUndo("text", id)}
        />
      )}
      {tab === "sticker" && (
        <DesktopStickerPanel
          stickerCatalog={stickerCatalog}
          activeStickers={editor.stickerLayers}
          onAddSticker={(item) => editor.addStickerLayer(item)}
          onDeleteSticker={(id) => deleteEditorLayerWithUndo("sticker", id)}
        />
      )}
      {tab === "date" && (
        <DesktopDateStampPanel
          dateStamp={editor.dateStamp}
          onUpdateDateStamp={editor.updateDateStamp}
        />
      )}
    </>
  );
}
