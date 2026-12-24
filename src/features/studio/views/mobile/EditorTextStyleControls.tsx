"use client";

import { TEXT_COLORS, PILL_BG_COLORS } from "../../core/editor-ink";
import { KittySlider } from "@/components/ui/KittySlider";
import { cn } from "@/lib/utils";
import {
  EDITOR_FONT_OPTIONS,
  type EditorFontId,
  type TextLayer,
} from "../../core/editor-types";

interface EditorTextStyleControlsProps {
  layer: TextLayer;
  section?: "all" | "font" | "style";
  onUpdate: (patch: Partial<Omit<TextLayer, "id">>) => void;
}

export function EditorTextStyleControls({
  layer,
  onUpdate,
  section = "all",
}: EditorTextStyleControlsProps) {
  return (
    <div className="space-y-3.5">
      {section !== "style" && <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            {section === "all" ? "Kiểu chữ" : "Phông chữ"}
          </p>
          <span className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
            {EDITOR_FONT_OPTIONS.length} font tiếng Việt
          </span>
        </div>
        <div className={cn("grid grid-cols-2 gap-2", section === "all" && "max-h-56 overflow-y-auto pr-1")}>
          {EDITOR_FONT_OPTIONS.map((font) => {
            const selected = layer.fontId === font.id;
            return (
              <button
                key={font.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onUpdate({ fontId: font.id as EditorFontId })}
                className={cn(
                  "cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 py-2 text-left transition-colors",
                  selected
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)]",
                )}
              >
                <span
                  className="block truncate text-base text-[var(--kb-ink-deep)]"
                  style={{
                    fontFamily: `var(${font.cssVar}), ${font.fallbackFamily}`,
                    fontWeight: font.weight,
                  }}
                >
                  {font.sample}
                </span>
                <span className="block truncate text-[10px] font-bold text-[var(--kb-ink-soft)]">
                  {font.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>}

      {section !== "font" && <>
      <div className="grid grid-cols-1 gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <div className="space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-deep)]">
            Màu chữ
          </span>
          <div className="flex flex-wrap items-center gap-2 p-1">
            {TEXT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Chọn màu chữ ${hex}`}
                onClick={() => onUpdate({ color: hex })}
                className={cn(
                  "size-9 shrink-0 cursor-pointer rounded-full border-2 transition-transform",
                  layer.color === hex
                    ? "scale-105 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)] ring-offset-1 ring-offset-[var(--kb-paper)]"
                    : "border-[var(--kb-ink-line-strong)] hover:scale-105",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-black text-[var(--kb-ink-deep)]">
            Nền chữ
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {PILL_BG_COLORS.map((bg) => {
              const active = layer.bgColor === bg.value;
              return (
                <button
                  key={bg.label}
                  type="button"
                  onClick={() => onUpdate({ bgColor: bg.value })}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 text-[11px] font-extrabold",
                    active
                      ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)]",
                  )}
                >
                  {bg.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3">
        <KittySlider
          label="Cỡ chữ"
          min={50}
          max={220}
          step={5}
          value={Math.round(layer.scale * 100)}
          tone="strawberry"
          onValueChange={(val) => onUpdate({ scale: val / 100 })}
        />
        <KittySlider
          label="Xoay"
          min={-45}
          max={45}
          step={1}
          unit="°"
          value={Math.round(layer.rotation)}
          tone="sky"
          onValueChange={(val) => onUpdate({ rotation: val })}
        />
      </div>
      </>}
    </div>
  );
}
