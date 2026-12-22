"use client";

import type { StudioFrame } from "../../core/studio-types";
import type { BeautyEngineMode } from "../../core/webgl-beauty";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { BeautyControlSheet } from "./BeautyControlSheet";
import { CaptureNextStepSheet } from "./CaptureNextStepSheet";
import { FlowLayoutSheet } from "./FlowLayoutSheet";
import { FramePickerSheet } from "./FramePickerSheet";

interface CaptureSheetsHostProps {
  beautyOpen: boolean;
  onBeautyOpenChange: (open: boolean) => void;
  layoutOpen: boolean;
  onLayoutOpenChange: (open: boolean) => void;
  frameOpen: boolean;
  onFrameOpenChange: (open: boolean) => void;
  nextOpen: boolean;
  onNextOpenChange: (open: boolean) => void;
  engineMode: BeautyEngineMode;
  targetShotCount: number;
  catalog: UseStudioCatalogResult;
  onSelectFrame: (frame: StudioFrame) => void;
  onDownloadClip: () => void;
}

export function CaptureSheetsHost({
  beautyOpen,
  onBeautyOpenChange,
  layoutOpen,
  onLayoutOpenChange,
  frameOpen,
  onFrameOpenChange,
  nextOpen,
  onNextOpenChange,
  engineMode,
  targetShotCount,
  catalog,
  onSelectFrame,
  onDownloadClip,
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
        onChangeBeauty={store.setBeautyField}
        onApplyPreset={store.setBeautyPreset}
        onResetBeauty={store.resetBeauty}
        onToggleFillLight={(enabled) =>
          store.updateToolbar({ fillLightEnabled: enabled })
        }
        onChangeFillWarmth={(warmth) =>
          store.updateToolbar({ fillLightWarmth: warmth })
        }
      />

      <FlowLayoutSheet
        open={layoutOpen}
        onOpenChange={onLayoutOpenChange}
        layoutPreset={store.layoutPreset}
        shootExtra={store.shootExtra}
        poseGuide={store.toolbar.poseGuide}
        onSelectLayout={store.setLayoutPreset}
        onToggleShootExtra={store.setShootExtra}
        onSelectPoseGuide={(poseGuide) => store.updateToolbar({ poseGuide })}
      />

      <FramePickerSheet
        open={frameOpen}
        onOpenChange={onFrameOpenChange}
        categories={catalog.categories}
        frames={catalog.frames}
        activeFrame={store.activeFrame}
        selectedCategory={catalog.selectedCategory}
        searchQuery={catalog.searchQuery}
        loading={catalog.loading}
        error={catalog.error}
        ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
        ghostOpacity={store.toolbar.ghostOpacity}
        onSelectCategory={catalog.setSelectedCategory}
        onChangeSearch={catalog.setSearchQuery}
        onResetFilters={catalog.resetFilters}
        onRetry={catalog.retry}
        onSelectFrame={onSelectFrame}
        onToggleGhost={(enabled) =>
          store.updateToolbar({ ghostOverlayEnabled: enabled })
        }
        onChangeGhostOpacity={(ghostOpacity) =>
          store.updateToolbar({ ghostOpacity })
        }
      />

      <CaptureNextStepSheet
        open={nextOpen}
        onOpenChange={onNextOpenChange}
        flowMode={store.flowMode}
        activeFrame={store.activeFrame}
        shots={store.shots}
        targetShotCount={targetShotCount}
        recordedClip={store.recordedClip}
        onDownloadClip={onDownloadClip}
        onClearShots={store.clearShots}
      />
    </>
  );
}
