"use client";

import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import type { BeautySettings } from "../../core/studio-types";
import type { BeautyEngineMode } from "../../core/webgl-beauty";

interface BeautyControlSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beauty: BeautySettings;
  engineMode: BeautyEngineMode;
  fillLightEnabled: boolean;
  fillLightWarmth: number;
  onChangeBeauty: (field: keyof BeautySettings, value: number) => void;
  onApplyPreset: (preset: BeautySettings) => void;
  onResetBeauty: () => void;
  onToggleFillLight: (enabled: boolean) => void;
  onChangeFillWarmth: (warmth: number) => void;
}

const BEAUTY_PRESETS: readonly { label: string; values: BeautySettings }[] = [
  { label: "Tự nhiên", values: { smooth: 25, brighten: 12, rosy: 15 } },
  { label: "Sáng trong", values: { smooth: 42, brighten: 38, rosy: 20 } },
  { label: "Đào hồng", values: { smooth: 50, brighten: 24, rosy: 52 } },
  { label: "Tắt hết", values: { smooth: 0, brighten: 0, rosy: 0 } },
];

export function BeautyControlSheet({
  open,
  onOpenChange,
  beauty,
  engineMode,
  fillLightEnabled,
  fillLightWarmth,
  onChangeBeauty,
  onApplyPreset,
  onResetBeauty,
  onToggleFillLight,
  onChangeFillWarmth,
}: BeautyControlSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Làm đẹp & Đèn bù sáng"
      description="Hiệu ứng làm đẹp dịu mắt theo thời gian thực 60fps"
      headerRight={
        <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-mint-soft)] px-2.5 py-1 text-[10px] font-black text-[var(--kb-mint-deep)]">
          {engineMode === "webgl" ? "WebGL 60fps" : "Canvas 2D"}
        </span>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {BEAUTY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onApplyPreset(preset.values)}
              className="min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] transition-colors hover:bg-[var(--kb-strawberry-soft)]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
          <KittySlider
            label="Mịn da dịu (Soft Smooth)"
            value={beauty.smooth}
            tone="peach"
            onValueChange={(v) => onChangeBeauty("smooth", v)}
          />
          <KittySlider
            label="Sáng da (Brighten)"
            value={beauty.brighten}
            tone="butter"
            onValueChange={(v) => onChangeBeauty("brighten", v)}
          />
          <KittySlider
            label="Hồng hào (Rosy Tone)"
            value={beauty.rosy}
            tone="strawberry"
            onValueChange={(v) => onChangeBeauty("rosy", v)}
          />
        </div>

        <div className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">
                Đèn bù sáng viền màn hình
              </p>
              <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
                Tạo viền sáng dịu quanh khung ngắm khi chụp thiếu sáng
              </p>
            </div>
            <KittySwitch
              checked={fillLightEnabled}
              onCheckedChange={onToggleFillLight}
              ariaLabel="Bật hoặc tắt đèn bù sáng viền màn hình"
            />
          </div>

          {fillLightEnabled && (
            <div className="space-y-1.5 pt-1">
              <KittySlider
                label="Tông đèn (Lạnh ↔ Ấm)"
                value={fillLightWarmth}
                tone="butter"
                onValueChange={onChangeFillWarmth}
              />
              <div className="flex justify-between text-[11px] font-bold text-[var(--kb-ink-soft)]">
                <span>Lạnh trong</span>
                <span>Kem dịu</span>
                <span>Ấm đào</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <KittyButton variant="neutral" size="sm" onClick={onResetBeauty}>
            Đặt lại làm đẹp về 0%
          </KittyButton>
        </div>
      </div>
    </KittySheet>
  );
}
