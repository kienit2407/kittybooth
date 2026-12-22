"use client";

import type { StudioFrame } from "../../core/studio-types";
import type { BeautyEngineMode } from "../../core/webgl-beauty";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { BeautyControlSheet } from "./BeautyControlSheet";
import { FlowLayoutSheet } from "./FlowLayoutSheet";
import { FramePickerSheet } from "./FramePickerSheet";

interface CaptureSheetsHostProps {
  beautyOpen: boolean;
  onBeautyOpenChange: (open: boolean) => void;
  layoutOpen: boolean;
  onLayoutOpenChange: (open: boolean) => void;
  frameOpen: boolean;
  onFrameOpenChange: (open: boolean) => void;
  engineMode: BeautyEngineMode;
  catalog: UseStudioCatalogResult;
  onFreeLayout: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
}

export function CaptureSheetsHost({
  beautyOpen,
  onBeautyOpenChange,
  layoutOpen,
  onLayoutOpenChange,
  frameOpen,
  onFrameOpenChange,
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
        onSelectLayout={preset => { onFreeLayout(); store.setLayoutPreset(preset); onLayoutOpenChange(false); }}
        onToggleShootExtra={enabled => { onFreeLayout(); store.setShootExtra(enabled); }}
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
        searchQuery={catalog.searchQuery}
        loading={catalog.loading}
        error={catalog.error}
        ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
        ghostOpacity={store.toolbar.ghostOpacity}
        onSelectCategory={catalog.setSelectedCategory}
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
      />
    </>
  );
}
