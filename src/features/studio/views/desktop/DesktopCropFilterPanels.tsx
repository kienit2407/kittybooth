"use client";

import { KittySlider } from "@/components/ui/KittySlider";
import { cn } from "@/lib/utils";
import { buildCanvasFilterString, COLOR_FILTER_PRESETS } from "../../core/color-filters";
import type { ColorFilterId } from "../../core/editor-types";

export { DesktopSlotsPanel } from "./DesktopSlotsPanel";

export function DesktopFilterPanel({
  activeFilterId,
  filterIntensity,
  samplePhotoUrl,
  onSelectFilter,
  onChangeIntensity,
}: {
  activeFilterId: ColorFilterId;
  filterIntensity: number;
  samplePhotoUrl: string | null;
  onSelectFilter: (id: ColorFilterId) => void;
  onChangeIntensity: (v: number) => void;
}) {
  const isOriginal = activeFilterId === "original";

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        {isOriginal ? (
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Đang hiển thị màu ảnh gốc. Chọn một bộ lọc bên dưới để chỉnh cường độ màu.
          </p>
        ) : (
          <KittySlider
            label="Cường độ bộ lọc"
            min={0}
            max={100}
            unit="%"
            tone="peach"
            value={filterIntensity}
            onValueChange={onChangeIntensity}
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {COLOR_FILTER_PRESETS.map((preset) => {
          const active = activeFilterId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFilter(preset.id)}
              className={cn(
                "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-colors",
                active
                  ? "border-[var(--kb-strawberry)] shadow-[0_3px_0_var(--kb-strawberry)]"
                  : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
              )}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--kb-radius-sm)] bg-[var(--kb-paper-grid)]">
                {samplePhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={samplePhotoUrl}
                    alt={preset.label}
                    style={{ filter: buildCanvasFilterString(preset.id, 90) }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{ backgroundColor: preset.swatch }}
                  />
                )}
              </div>
              <p className="mt-1.5 truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
                {preset.label}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
