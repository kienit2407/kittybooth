"use client";

import { kittyToast } from "@/components/ui/KittyToast";
import type { EditorToolTab } from "../../core/editor-types";
import {
  cloneFaceArConfig,
  EMPTY_FACE_AR_CONFIG,
  type FaceAccessoryZone,
} from "../../core/face-ar-types";
import { getShotPreviewUrl, type StudioFrame } from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorSlotSelectorPills } from "../../components/capture/EditorSlotSelectorPills";
import { EditorDateStampSheet } from "./EditorDateStampSheet";
import { deleteEditorLayerWithUndo } from "./editor-stage-undo";
import { EditorExportReadySheet } from "./EditorExportReadySheet";
import { EditorFilterSheet } from "./EditorFilterSheet";
import { EditorFrameSheet } from "./EditorFrameSheet";
import { EditorSlotsSheet } from "./EditorSlotsSheet";
import { EditorStickerSheet } from "./EditorStickerSheet";
import { EditorTextSheet } from "./EditorTextSheet";
import { FaceAccessorySheet } from "./FaceAccessorySheet";
import { FaceEffectSheet } from "./FaceEffectSheet";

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
  const samplePhotoUrl = studio.shots[0] ? getShotPreviewUrl(studio.shots[0]) : null;

  const activeSlotShotId = editor.slotAssignments[selectedSlotIndex];
  const activeSlotShot =
    (activeSlotShotId
      ? studio.shots.find((s) => s.id === activeSlotShotId)
      : undefined) ?? studio.shots[0];
  const activeShotFaceAr = activeSlotShot?.faceAr ?? EMPTY_FACE_AR_CONFIG;
  const slotCount = studio.activeFrame?.slots.length ?? 0;

  const updateActiveShotEffect = (slug: string | null, defaultIntensity?: number) => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      effectSlug: slug,
      effectIntensity:
        slug === null ? base.effectIntensity : (defaultIntensity ?? 75),
    });
  };

  const updateActiveShotIntensity = (value: number) => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      effectIntensity: value,
    });
  };

  const toggleActiveShotAccessory = (
    zone: FaceAccessoryZone,
    slug: string | null,
  ) => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    const current = base.accessories[zone] ?? null;
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      accessories: {
        ...base.accessories,
        [zone]: current === slug ? null : slug,
      },
    });
  };

  const clearActiveShotAccessories = () => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      accessories: {},
    });
  };

  const handleApplyFaceArToAll = () => {
    if (!activeSlotShot) return;
    studio.applyFaceArToAllShots(activeSlotShot.faceAr ?? null);
    kittyToast.success({
      id: "editor-face-ar-all",
      title: "Đã áp dụng cho tất cả các ô ảnh",
    });
  };

  const handleSelectFrame = (frame: StudioFrame) => {
    studio.setActiveFrame(frame, false);
    editor.syncSlotsWithShots(frame.slots.length, studio.shots);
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

      <FaceEffectSheet
        open={activeTab === "effect"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        activeSlug={activeShotFaceAr.effectSlug}
        intensity={activeShotFaceAr.effectIntensity}
        onSelectEffect={updateActiveShotEffect}
        onChangeIntensity={updateActiveShotIntensity}
        onApplyAllSlots={slotCount > 1 ? handleApplyFaceArToAll : undefined}
        slotLabel={`Ô ${selectedSlotIndex + 1}`}
        headerSlot={
          <EditorSlotSelectorPills
            slotCount={slotCount}
            selectedSlotIndex={selectedSlotIndex}
            slotAssignments={editor.slotAssignments}
            shots={studio.shots}
            onSelectSlot={(idx) =>
              editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
            }
          />
        }
      />

      <FaceAccessorySheet
        open={activeTab === "accessory"}
        onOpenChange={(open) => {
          if (!open) onCloseTab();
        }}
        activeByZone={activeShotFaceAr.accessories}
        onToggleAccessory={toggleActiveShotAccessory}
        onClearAll={clearActiveShotAccessories}
        onApplyAllSlots={slotCount > 1 ? handleApplyFaceArToAll : undefined}
        slotLabel={`Ô ${selectedSlotIndex + 1}`}
        headerSlot={
          <EditorSlotSelectorPills
            slotCount={slotCount}
            selectedSlotIndex={selectedSlotIndex}
            slotAssignments={editor.slotAssignments}
            shots={studio.shots}
            onSelectSlot={(idx) =>
              editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
            }
          />
        }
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
