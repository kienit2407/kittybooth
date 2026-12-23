"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { FlowLayoutContent } from "../../components/capture/FlowLayoutContent";
import type {
  CaptureLayoutPresetId,
  PoseGuideMode,
} from "../../core/studio-types";

interface FlowLayoutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  poseGuide: PoseGuideMode;
  onSelectLayout: (preset: CaptureLayoutPresetId) => void;
  onToggleShootExtra: (enabled: boolean) => void;
  onSelectPoseGuide: (mode: PoseGuideMode) => void;
}

export function FlowLayoutSheet({
  open,
  onOpenChange,
  layoutPreset,
  shootExtra,
  poseGuide,
  onSelectLayout,
  onToggleShootExtra,
  onSelectPoseGuide,
}: FlowLayoutSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Bố cục ảnh"
      description="Chọn cách xếp ảnh. Bạn vẫn có thể đổi khung sau khi chụp."
    >
      <FlowLayoutContent
        layoutPreset={layoutPreset}
        shootExtra={shootExtra}
        poseGuide={poseGuide}
        onSelectLayout={onSelectLayout}
        onToggleShootExtra={onToggleShootExtra}
        onSelectPoseGuide={onSelectPoseGuide}
      />
    </KittySheet>
  );
}
