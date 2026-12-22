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
      aria-label="Đổi màu nền khung Basic"
      className="space-y-2.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-strawberry)]/35 bg-[var(--kb-strawberry-soft)]/35 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-black text-[var(--kb-ink-deep)]">
          <BasicColorPaletteIcon className="h-4 w-4 text-[var(--kb-strawberry-deep)]" />
          <span>Màu &amp; hoa văn khung Basic</span>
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

      <div className="flex flex-wrap items-center gap-2">
        {BASIC_BG_PRESETS.map((preset) => {
          const active = basicBg.enabled && basicBg.color === preset.color;
          return (
            <button
              key={preset.id}
              type="button"
              aria-label={`Chọn màu nền ${preset.label}`}
              onClick={() =>
                onChangeBasicBg({
                  enabled: true,
                  color: preset.color,
                  patternColor: preset.patternColor,
                })
              }
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 transition-transform active:scale-95",
                active
                  ? "scale-105 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                  : "border-[var(--kb-ink-line-strong)]",
              )}
              style={{ backgroundColor: preset.color }}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {PATTERN_OPTIONS.map((pat) => {
          const active = basicBg.enabled && basicBg.pattern === pat.id;
          return (
            <button
              key={pat.id}
              type="button"
              onClick={() => onChangeBasicBg({ enabled: true, pattern: pat.id })}
              className={cn(
                "min-h-8 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 text-[11px] font-extrabold",
                active
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)]",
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
