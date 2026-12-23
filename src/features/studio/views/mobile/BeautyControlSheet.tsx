"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { BeautyPanelContent } from "../../components/capture/BeautyPanelContent";
import type { BeautySettings } from "../../core/studio-types";
import type { BeautyEngineMode } from "../../core/webgl-beauty";

interface BeautyControlSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beauty: BeautySettings;
  engineMode: BeautyEngineMode;
  fillLightEnabled: boolean;
  fillLightWarmth: number;
  fillLightIntensity: number;
  onChangeBeauty: (field: keyof BeautySettings, value: number) => void;
  onApplyPreset: (preset: BeautySettings) => void;
  onToggleFillLight: (enabled: boolean) => void;
  onChangeFillWarmth: (warmth: number) => void;
  onChangeFillIntensity: (intensity: number) => void;
}

export function BeautyControlSheet({
  open,
  onOpenChange,
  beauty,
  engineMode,
  fillLightEnabled,
  fillLightWarmth,
  fillLightIntensity,
  onChangeBeauty,
  onApplyPreset,
  onToggleFillLight,
  onChangeFillWarmth,
  onChangeFillIntensity,
}: BeautyControlSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      transparentOverlay
      className="max-h-[54dvh]"
      title="Làm đẹp và ánh sáng"
      description={
        engineMode === "webgl"
          ? "Thay đổi được áp dụng ngay trên gương camera."
          : "Máy này chỉ hỗ trợ chỉnh ánh sáng cơ bản."
      }
    >
      <BeautyPanelContent
        beauty={beauty}
        fillLightEnabled={fillLightEnabled}
        fillLightWarmth={fillLightWarmth}
        fillLightIntensity={fillLightIntensity}
        onChangeBeauty={onChangeBeauty}
        onApplyPreset={onApplyPreset}
        onToggleFillLight={onToggleFillLight}
        onChangeFillWarmth={onChangeFillWarmth}
        onChangeFillIntensity={onChangeFillIntensity}
      />
    </KittySheet>
  );
}
