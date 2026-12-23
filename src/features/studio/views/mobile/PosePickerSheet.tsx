"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { PosePickerContent } from "../../components/capture/PosePickerContent";
import type { PoseFilterCategory } from "../../core/pose-catalog";
import type { PoseGuideMode } from "../../core/studio-types";

interface PosePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  poseGuide: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPose: (mode: PoseFilterCategory, poseId: string) => void;
  onTurnOff: () => void;
}

export function PosePickerSheet({
  open,
  onOpenChange,
  poseGuide,
  selectedPoseId,
  onSelectPose,
  onTurnOff,
}: PosePickerSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      transparentOverlay
      className="max-h-[56dvh]"
      title="Gợi ý tạo dáng"
      description="Chọn ảnh mẫu để hiển thị gọn ở góc màn chụp."
    >
      <PosePickerContent
        poseGuide={poseGuide}
        selectedPoseId={selectedPoseId}
        onSelectPose={(mode, poseId) => {
          onSelectPose(mode, poseId);
          onOpenChange(false);
        }}
        onTurnOff={() => {
          onTurnOff();
          onOpenChange(false);
        }}
      />
    </KittySheet>
  );
}
