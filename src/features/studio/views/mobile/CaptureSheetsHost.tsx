"use client";

import type { StudioFrame } from "../../core/studio-types";
import type { BeautyEngineMode } from "../../core/webgl-beauty";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { BeautyControlSheet } from "./BeautyControlSheet";
import { FaceAccessorySheet } from "./FaceAccessorySheet";
import { FaceEffectSheet } from "./FaceEffectSheet";
import { FlowLayoutSheet } from "./FlowLayoutSheet";
import { FramePickerSheet } from "./FramePickerSheet";
import { PosePickerSheet } from "./PosePickerSheet";

interface CaptureSheetsHostProps {
  beautyOpen: boolean;
  onBeautyOpenChange: (open: boolean) => void;
  effectOpen: boolean;
  onEffectOpenChange: (open: boolean) => void;
  accessoryOpen: boolean;
  onAccessoryOpenChange: (open: boolean) => void;
  layoutOpen: boolean;
  onLayoutOpenChange: (open: boolean) => void;
  frameOpen: boolean;
  onFrameOpenChange: (open: boolean) => void;
  poseOpen: boolean;
  onPoseOpenChange: (open: boolean) => void;
  engineMode: BeautyEngineMode;
  catalog: UseStudioCatalogResult;
  onFreeLayout: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
}

export function CaptureSheetsHost({
  beautyOpen,
  onBeautyOpenChange,
  effectOpen,
  onEffectOpenChange,
  accessoryOpen,
  onAccessoryOpenChange,
  layoutOpen,
  onLayoutOpenChange,
  frameOpen,
  onFrameOpenChange,
  poseOpen,
  onPoseOpenChange,
  engineMode,
  catalog,
  onFreeLayout,
  onSelectFrame,
}: CaptureSheetsHostProps) {
  const store = useStudioStore();

  return (
    <>
      <BeautyControlSheet
        open={beautyOpen}
        onOpenChange={onBeautyOpenChange}
        beauty={store.beauty}
        engineMode={engineMode}
        fillLightEnabled={store.toolbar.fillLightEnabled}
        fillLightWarmth={store.toolbar.fillLightWarmth}
        fillLightIntensity={store.toolbar.fillLightIntensity}
        onChangeBeauty={store.setBeautyField}
        onApplyPreset={store.setBeautyPreset}
        onToggleFillLight={(enabled) =>
          store.updateToolbar({ fillLightEnabled: enabled })
        }
        onChangeFillWarmth={(warmth) =>
          store.updateToolbar({ fillLightWarmth: warmth })
        }
        onChangeFillIntensity={(fillLightIntensity) =>
          store.updateToolbar({ fillLightIntensity })
        }
      />

      <FaceEffectSheet
        open={effectOpen}
        onOpenChange={onEffectOpenChange}
        activeSlug={store.faceAr.effectSlug}
        intensity={store.faceAr.effectIntensity}
        onSelectEffect={store.setFaceEffect}
        onChangeIntensity={store.setFaceEffectIntensity}
      />

      <FaceAccessorySheet
        open={accessoryOpen}
        onOpenChange={onAccessoryOpenChange}
        activeByZone={store.faceAr.accessories}
        onToggleAccessory={store.toggleFaceAccessory}
        onClearAll={store.clearFaceAccessories}
      />

      <FlowLayoutSheet
        open={layoutOpen}
        onOpenChange={onLayoutOpenChange}
        layoutPreset={store.layoutPreset}
        shootExtra={store.shootExtra}
        poseGuide={store.toolbar.poseGuide}
        onSelectLayout={(preset) => {
          onFreeLayout();
          store.setLayoutPreset(preset);
          onLayoutOpenChange(false);
        }}
        onToggleShootExtra={(enabled) => store.setShootExtra(enabled)}
        onSelectPoseGuide={(poseGuide) => store.updateToolbar({ poseGuide })}
      />

      <FramePickerSheet
        open={frameOpen}
        onOpenChange={onFrameOpenChange}
        categories={catalog.categories}
        frames={catalog.frames}
        totalFrames={catalog.totalFrames}
        hasMore={catalog.hasMore}
        loadingMore={catalog.loadingMore}
        activeFrame={store.activeFrame}
        selectedCategory={catalog.selectedCategory}
        selectedLayoutPreset={catalog.selectedLayoutPreset}
        searchQuery={catalog.searchQuery}
        loading={catalog.loading}
        error={catalog.error}
        ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
        ghostOpacity={store.toolbar.ghostOpacity}
        shootExtra={store.shootExtra}
        onSelectCategory={catalog.setSelectedCategory}
        onSelectLayoutPreset={catalog.setSelectedLayoutPreset}
        onChangeSearch={catalog.setSearchQuery}
        onLoadMore={catalog.loadMore}
        onResetFilters={catalog.resetFilters}
        onRetry={catalog.retry}
        onSelectFrame={onSelectFrame}
        onToggleGhost={(enabled) =>
          store.updateToolbar({ ghostOverlayEnabled: enabled })
        }
        onChangeGhostOpacity={(ghostOpacity) =>
          store.updateToolbar({ ghostOpacity })
        }
        onToggleShootExtra={(enabled) => store.setShootExtra(enabled)}
      />

      <PosePickerSheet
        open={poseOpen}
        onOpenChange={onPoseOpenChange}
        poseGuide={store.toolbar.poseGuide}
        selectedPoseId={store.selectedPoseId}
        onSelectPose={(mode, poseId) => store.selectPoseGuide(mode, poseId)}
        onTurnOff={() => store.selectPoseGuide("off")}
      />
    </>
  );
}
