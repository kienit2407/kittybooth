"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { KittySlider } from "@/components/ui/KittySlider";
import { cn } from "@/lib/utils";
import {
  buildCanvasFilterString,
  COLOR_FILTER_PRESETS,
} from "../../core/color-filters";
import type { ColorFilterId } from "../../core/editor-types";

interface EditorFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFilterId: ColorFilterId;
  filterIntensity: number;
  samplePhotoUrl: string | null;
  onSelectFilter: (id: ColorFilterId) => void;
  onChangeIntensity: (intensity: number) => void;
}

export function EditorFilterSheet({
  open,
  onOpenChange,
  activeFilterId,
  filterIntensity,
  samplePhotoUrl,
  onSelectFilter,
  onChangeIntensity,
}: EditorFilterSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Bộ lọc màu Hàn Quốc"
      description="14 tone màu photobooth pastel & máy phim kèm thanh cường độ"
    >
      <div className="space-y-4">
        <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
          <KittySlider
            label="Cường độ bộ lọc"
            min={0}
            max={100}
            value={activeFilterId === "original" ? 0 : filterIntensity}
            disabled={activeFilterId === "original"}
            tone="peach"
            onValueChange={onChangeIntensity}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {COLOR_FILTER_PRESETS.map((preset) => {
            const isSelected = activeFilterId === preset.id;
            const cssFilter = buildCanvasFilterString(preset.id, 100);

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectFilter(preset.id)}
                className={cn(
                  "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-all active:scale-95",
                  isSelected
                    ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                    : "border-[var(--kb-ink-line)]",
                )}
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--kb-radius-control)]"
                  style={{ backgroundColor: preset.swatch }}
                >
                  {samplePhotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={samplePhotoUrl}
                      alt={preset.label}
                      style={{ filter: cssFilter }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{ backgroundColor: preset.swatch }}
                    />
                  )}
                  <span className="absolute right-1 bottom-1 rounded bg-[var(--kb-ink-deep)]/65 px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--kb-surface-card)]">
                    {preset.tag}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                  {preset.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </KittySheet>
  );
}
