"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import type {
  ActiveAccessoriesByZone,
  FaceAccessoryZone,
} from "../../core/face-ar-types";
import { FaceAccessoryPanelContent } from "../../components/capture/FaceAccessoryPanelContent";
import { useFaceArCatalog } from "../../hooks/useFaceArCatalog";

interface FaceAccessorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeByZone: ActiveAccessoriesByZone;
  onToggleAccessory: (zone: FaceAccessoryZone, slug: string | null) => void;
  onClearAll: () => void;
  onApplyAllSlots?: () => void;
  slotLabel?: string;
  headerSlot?: React.ReactNode;
}

export function FaceAccessorySheet({
  open,
  onOpenChange,
  activeByZone,
  onToggleAccessory,
  onClearAll,
  onApplyAllSlots,
  slotLabel,
  headerSlot,
}: FaceAccessorySheetProps) {
  const catalog = useFaceArCatalog(open);

  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Phụ kiện 3D."
      description="Phối nón, kính, khăn choàng & má hồng xoay 3D tự nhiên theo đầu."
      transparentOverlay
      allowPreviewInteraction
      className="kb-editor-drawer"
    >
      <div className="space-y-3">
        {headerSlot}
        <FaceAccessoryPanelContent
          accessories={catalog.accessories}
          loading={catalog.loading}
          error={catalog.error}
          onRetry={() => void catalog.ensureLoaded(true)}
          activeByZone={activeByZone}
          onToggleAccessory={onToggleAccessory}
          onClearAll={onClearAll}
          onApplyAllSlots={onApplyAllSlots}
          slotLabel={slotLabel}
        />
      </div>
    </KittySheet>
  );
}
