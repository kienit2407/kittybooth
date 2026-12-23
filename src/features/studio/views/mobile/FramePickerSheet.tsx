"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { FramePickerContent } from "../../components/capture/FramePickerContent";
import type {
  FrameLayoutFilterPreset,
  StudioCategory,
  StudioFrame,
} from "../../core/studio-types";

interface FramePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  hasMore: boolean;
  loadingMore: boolean;
  activeFrame: StudioFrame | null;
  selectedCategory: string;
  selectedLayoutPreset: FrameLayoutFilterPreset;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  ghostOverlayEnabled: boolean;
  ghostOpacity: number;
  shootExtra: boolean;
  onSelectCategory: (slug: string) => void;
  onSelectLayoutPreset: (preset: FrameLayoutFilterPreset) => void;
  onChangeSearch: (query: string) => void;
  onLoadMore: () => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
  onToggleGhost: (enabled: boolean) => void;
  onChangeGhostOpacity: (opacity: number) => void;
  onToggleShootExtra: (enabled: boolean) => void;
}

export function FramePickerSheet({
  open,
  onOpenChange,
  onSelectFrame,
  ...rest
}: FramePickerSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Chọn khung ảnh"
      description="Lọc theo khổ ảnh hoặc danh mục, chạm vào khung để dùng ngay."
    >
      <FramePickerContent
        {...rest}
        onSelectFrame={(frame) => {
          onSelectFrame(frame);
          onOpenChange(false);
        }}
        gridClassName="grid-cols-3 gap-2.5"
      />
    </KittySheet>
  );
}
