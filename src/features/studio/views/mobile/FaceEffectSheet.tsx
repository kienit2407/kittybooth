"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { FaceEffectPanelContent } from "../../components/capture/FaceEffectPanelContent";
import { useFaceArCatalog } from "../../hooks/useFaceArCatalog";

interface FaceEffectSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeSlug: string | null;
  intensity: number;
  onSelectEffect: (slug: string | null, defaultIntensity?: number) => void;
  onChangeIntensity: (value: number) => void;
  onApplyAllSlots?: () => void;
  slotLabel?: string;
  headerSlot?: React.ReactNode;
}

export function FaceEffectSheet({
  open,
  onOpenChange,
  activeSlug,
  intensity,
  onSelectEffect,
  onChangeIntensity,
  onApplyAllSlots,
  slotLabel,
  headerSlot,
}: FaceEffectSheetProps) {
  const catalog = useFaceArCatalog(open);

  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Hiệu ứng khuôn mặt."
      description="Biến hóa gương mặt vui nhộn & dễ thương theo thời gian thực."
      transparentOverlay
      allowPreviewInteraction
      className="kb-editor-drawer"
    >
      <div className="space-y-3">
        {headerSlot}
        <FaceEffectPanelContent
          effects={catalog.effects}
          loading={catalog.loading}
          error={catalog.error}
          onRetry={() => void catalog.ensureLoaded(true)}
          activeSlug={activeSlug}
          intensity={intensity}
          onSelectEffect={onSelectEffect}
          onChangeIntensity={onChangeIntensity}
          onApplyAllSlots={onApplyAllSlots}
          slotLabel={slotLabel}
        />
      </div>
    </KittySheet>
  );
}
