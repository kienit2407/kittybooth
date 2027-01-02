"use client";

import { kittyToast } from "@/components/ui/KittyToast";
import type { EditorToolTab } from "../../core/editor-types";
import {
  cloneFaceArConfig,
  EMPTY_FACE_AR_CONFIG,
  type FaceAccessoryZone,
} from "../../core/face-ar-types";
import { getShotPreviewUrl, type StudioFrame } from "../../core/studio-types";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useFaceArCatalog } from "../../hooks/useFaceArCatalog";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { EditorSlotSelectorPills } from "../../components/capture/EditorSlotSelectorPills";
import { FaceAccessoryPanelContent } from "../../components/capture/FaceAccessoryPanelContent";
import { FaceEffectPanelContent } from "../../components/capture/FaceEffectPanelContent";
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
  const faceArCatalog = useFaceArCatalog(tab === "effect" || tab === "accessory");
  const selectedSlotIndex =
    editor.selectedTarget?.kind === "slot" ? editor.selectedTarget.slotIndex : 0;
  const selectedTextId =
    editor.selectedTarget?.kind === "text" ? editor.selectedTarget.id : null;
  const slotCount = studio.activeFrame?.slots.length ?? 0;
  const activeSlotShotId = editor.slotAssignments[selectedSlotIndex];
  const activeSlotShot =
    (activeSlotShotId
      ? studio.shots.find((s) => s.id === activeSlotShotId)
      : undefined) ?? studio.shots[0];
  const activeShotFaceAr = activeSlotShot?.faceAr ?? EMPTY_FACE_AR_CONFIG;

  const handleSelectEffect = (slug: string | null, defaultIntensity?: number) => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      effectSlug: slug,
      effectIntensity:
        slug === null ? base.effectIntensity : (defaultIntensity ?? 75),
    });
  };

  const handleChangeIntensity = (value: number) => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, {
      ...base,
      effectIntensity: value,
    });
  };

  const handleToggleAccessory = (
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

  const handleClearAccessories = () => {
    if (!activeSlotShot) return;
    const base = cloneFaceArConfig(activeSlotShot.faceAr);
    studio.updateShotFaceAr(activeSlotShot.id, { ...base, accessories: {} });
  };

  const handleApplyAll = () => {
    if (!activeSlotShot) return;
    studio.applyFaceArToAllShots(activeSlotShot.faceAr ?? null);
    kittyToast.success({
      id: "editor-face-ar-all",
      title: "Đã áp dụng cho tất cả các ô ảnh",
    });
  };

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
          samplePhotoUrl={studio.shots[0] ? getShotPreviewUrl(studio.shots[0]) : null}
          onSelectFilter={editor.setFilter}
          onChangeIntensity={editor.setFilterIntensity}
        />
      )}
      {tab === "effect" && (
        <div className="space-y-3">
          <EditorSlotSelectorPills
            slotCount={slotCount}
            selectedSlotIndex={selectedSlotIndex}
            slotAssignments={editor.slotAssignments}
            shots={studio.shots}
            onSelectSlot={(idx) =>
              editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
            }
          />
          <FaceEffectPanelContent
            effects={faceArCatalog.effects}
            loading={faceArCatalog.loading}
            error={faceArCatalog.error}
            onRetry={() => void faceArCatalog.ensureLoaded(true)}
            activeSlug={activeShotFaceAr.effectSlug}
            intensity={activeShotFaceAr.effectIntensity}
            onSelectEffect={handleSelectEffect}
            onChangeIntensity={handleChangeIntensity}
            onApplyAllSlots={slotCount > 1 ? handleApplyAll : undefined}
            slotLabel={`Ô ${selectedSlotIndex + 1}`}
          />
        </div>
      )}
      {tab === "accessory" && (
        <div className="space-y-3">
          <EditorSlotSelectorPills
            slotCount={slotCount}
            selectedSlotIndex={selectedSlotIndex}
            slotAssignments={editor.slotAssignments}
            shots={studio.shots}
            onSelectSlot={(idx) =>
              editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
            }
          />
          <FaceAccessoryPanelContent
            accessories={faceArCatalog.accessories}
            loading={faceArCatalog.loading}
            error={faceArCatalog.error}
            onRetry={() => void faceArCatalog.ensureLoaded(true)}
            activeByZone={activeShotFaceAr.accessories}
            onToggleAccessory={handleToggleAccessory}
            onClearAll={handleClearAccessories}
            onApplyAllSlots={slotCount > 1 ? handleApplyAll : undefined}
            slotLabel={`Ô ${selectedSlotIndex + 1}`}
          />
        </div>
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
