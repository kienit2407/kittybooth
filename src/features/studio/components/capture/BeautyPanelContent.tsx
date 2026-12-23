"use client";

import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  FILL_LIGHT_PRESETS,
  type BeautySettings,
} from "../../core/studio-types";

export interface BeautyPanelContentProps {
  beauty: BeautySettings;
  fillLightEnabled: boolean;
  fillLightWarmth: number;
  fillLightIntensity: number;
  onChangeBeauty: (field: keyof BeautySettings, value: number) => void;
  onApplyPreset: (preset: BeautySettings) => void;
  onToggleFillLight: (enabled: boolean) => void;
  onChangeFillWarmth: (warmth: number) => void;
  onChangeFillIntensity: (intensity: number) => void;
}

const BEAUTY_PRESETS: readonly { label: string; values: BeautySettings }[] = [
  { label: "Tự nhiên", values: { smooth: 25, brighten: 12, rosy: 15 } },
  { label: "Sáng trong", values: { smooth: 42, brighten: 38, rosy: 20 } },
  { label: "Đào hồng", values: { smooth: 50, brighten: 24, rosy: 52 } },
  { label: "Tắt hết", values: { smooth: 0, brighten: 0, rosy: 0 } },
];

function isPresetSelected(current: BeautySettings, target: BeautySettings): boolean {
  return (
    current.smooth === target.smooth &&
    current.brighten === target.brighten &&
    current.rosy === target.rosy
  );
}

export function BeautyPanelContent({
  beauty,
  fillLightEnabled,
  fillLightWarmth,
  fillLightIntensity,
  onChangeBeauty,
  onApplyPreset,
  onToggleFillLight,
  onChangeFillWarmth,
  onChangeFillIntensity,
}: BeautyPanelContentProps) {
  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Gói làm đẹp nhanh">
        {BEAUTY_PRESETS.map((preset) => {
          const active = isPresetSelected(beauty, preset.values);
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={active}
              onClick={() => onApplyPreset(preset.values)}
              className={cn(
                "min-h-10 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2 text-xs font-extrabold transition-all active:translate-y-[1px]",
                active
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-strawberry-soft)]",
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
        <KittySlider
          label="Mịn da"
          value={beauty.smooth}
          tone="peach"
          onValueChange={(v) => onChangeBeauty("smooth", v)}
        />
        <KittySlider
          label="Sáng da"
          value={beauty.brighten}
          tone="butter"
          onValueChange={(v) => onChangeBeauty("brighten", v)}
        />
        <KittySlider
          label="Hồng hào"
          value={beauty.rosy}
          tone="strawberry"
          onValueChange={(v) => onChangeBeauty("rosy", v)}
        />
      </div>

      <div className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">
              Đèn trợ sáng toàn màn hình
            </p>
            <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
              Sáng toàn bộ nền màn hình để hắt sáng lên mặt khi chụp thiếu sáng
            </p>
          </div>
          <KittySwitch
            checked={fillLightEnabled}
            onCheckedChange={onToggleFillLight}
            ariaLabel="Bật hoặc tắt đèn trợ sáng toàn màn hình"
          />
        </div>

        {fillLightEnabled && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Chọn tông đèn">
              {FILL_LIGHT_PRESETS.map((tone) => {
                const active = Math.abs(fillLightWarmth - tone.warmth) <= 12;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeFillWarmth(tone.warmth)}
                    className={cn(
                      "flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--kb-radius-control)] border px-2 text-xs font-extrabold transition-all",
                      active
                        ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                        : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-[var(--kb-ink-line-strong)]"
                      style={{ backgroundColor: tone.hex }}
                    />
                    <span className="truncate">{tone.label}</span>
                  </button>
                );
              })}
            </div>

            <KittySlider
              label="Độ ấm ánh sáng"
              value={fillLightWarmth}
              min={0}
              max={100}
              tone="butter"
              onValueChange={onChangeFillWarmth}
            />

            <KittySlider
              label="Cường độ sáng"
              value={fillLightIntensity}
              min={50}
              max={100}
              tone="peach"
              onValueChange={onChangeFillIntensity}
            />
          </div>
        )}
      </div>
    </div>
  );
}
