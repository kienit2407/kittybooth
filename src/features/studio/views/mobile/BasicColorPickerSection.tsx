"use client";

import { BasicColorPaletteIcon } from "@/components/icons/BasicColorPaletteIcon";
import { cn } from "@/lib/utils";
import {
  BASIC_BG_PRESETS,
  type BasicFrameBackground,
  type BasicPatternId,
} from "../../core/editor-types";

interface BasicColorPickerSectionProps {
  basicBg: BasicFrameBackground;
  onChangeBasicBg: (patch: Partial<BasicFrameBackground>) => void;
}

const PATTERN_OPTIONS: ReadonlyArray<{ id: BasicPatternId; label: string }> = [
  { id: "none", label: "Trơn" },
  { id: "dots", label: "Chấm bi" },
  { id: "gingham", label: "Caro" },
  { id: "stripes", label: "Sọc chéo" },
  { id: "hearts", label: "Trái tim" },
];

export function BasicColorPickerSection({
  basicBg,
  onChangeBasicBg,
}: BasicColorPickerSectionProps) {
  return (
    <section
      aria-label="Đổi nền khung"
      className="space-y-2 border-b border-[var(--kb-ink-line)] pb-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-black text-[var(--kb-ink-deep)]">
          <BasicColorPaletteIcon className="h-4 w-4 text-[var(--kb-strawberry-deep)]" />
          <span>Nền khung</span>
        </div>
        {basicBg.enabled && (
          <button
            type="button"
            onClick={() => onChangeBasicBg({ enabled: false, pattern: "none" })}
            className="cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--kb-ink-soft)]"
          >
            Về màu gốc
          </button>
        )}
      </div>

      <div className="flex snap-x items-center gap-1 overflow-x-auto pb-1">
        {BASIC_BG_PRESETS.map((preset) => {
          const active = basicBg.enabled && basicBg.color === preset.color;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              aria-label={`Chọn màu nền ${preset.label}`}
              onClick={() =>
                onChangeBasicBg({
                  enabled: true,
                  color: preset.color,
                  patternColor: preset.patternColor,
                })
              }
              className={cn(
                "flex size-11 shrink-0 snap-start cursor-pointer items-center justify-center rounded-full border-2 transition-transform active:scale-95",
                active
                  ? "scale-105 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                  : "border-[var(--kb-ink-line-strong)]",
              )}
              style={{ backgroundColor: preset.color }}
            />
          );
        })}
      </div>

      <div className="flex snap-x items-center gap-1 overflow-x-auto">
        {PATTERN_OPTIONS.map((pat) => {
          const active = basicBg.enabled && basicBg.pattern === pat.id;
          return (
            <button
              key={pat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeBasicBg({ enabled: true, pattern: pat.id })}
              className={cn(
                "min-h-11 shrink-0 snap-start cursor-pointer rounded-[var(--kb-radius-control)] px-2.5 text-xs font-extrabold",
                active
                  ? "bg-[var(--kb-butter)] text-[var(--kb-butter-fg)]"
                  : "bg-[var(--kb-paper-grid)] text-[var(--kb-ink-deep)]",
              )}
            >
              {pat.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
