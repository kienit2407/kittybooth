"use client";

import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  CAPTURE_LAYOUT_PRESETS,
  formatShootExtraSummary,
  getLayoutPreset,
  type CaptureLayoutPresetId,
  type PoseGuideMode,
} from "../../core/studio-types";

export interface FlowLayoutContentProps {
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  poseGuide: PoseGuideMode;
  onSelectLayout: (preset: CaptureLayoutPresetId) => void;
  onToggleShootExtra: (enabled: boolean) => void;
  onSelectPoseGuide: (mode: PoseGuideMode) => void;
}

const POSE_OPTIONS: readonly { id: PoseGuideMode; label: string }[] = [
  { id: "off", label: "Tắt" },
  { id: "solo", label: "1 người" },
  { id: "couple", label: "Cặp đôi" },
  { id: "group", label: "Nhóm" },
  { id: "idol", label: "Idol" },
];

export function FlowLayoutContent({
  layoutPreset,
  shootExtra,
  poseGuide,
  onSelectLayout,
  onToggleShootExtra,
  onSelectPoseGuide,
}: FlowLayoutContentProps) {
  const activePreset = getLayoutPreset(layoutPreset);

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-3 gap-2">
        {CAPTURE_LAYOUT_PRESETS.map((preset) => {
          const active = preset.id === layoutPreset;
          const total = shootExtra ? preset.extraShotCount : preset.baseShotCount;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectLayout(preset.id)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-[var(--kb-radius-tile)] border-2 p-2.5 text-center transition-all",
                active
                  ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] hover:bg-[var(--kb-paper-grid)]/60",
              )}
            >
              <span
                aria-hidden="true"
                className="mb-1.5 grid h-12 gap-0.5 rounded-sm bg-[var(--kb-ink)] p-1"
                style={{
                  gridTemplateColumns: preset.id === "1x4" ? "1fr" : "1fr 1fr",
                  width: preset.id === "1x4" ? 22 : 42,
                }}
              >
                {Array.from({ length: preset.baseShotCount }, (_, i) => (
                  <span key={i} className="rounded-xs bg-[var(--kb-paper)]" />
                ))}
              </span>
              <span className="text-sm font-black text-[var(--kb-ink-deep)]">
                {preset.id.replace("x", "×")}
              </span>
              <span className="mt-0.5 text-[10.5px] font-bold text-[var(--kb-ink-soft)]">
                {preset.description}
              </span>
              <span className="kb-tabular mt-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-strawberry-deep)]">
                {total} tấm
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 p-3">
        <div>
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            Chụp thêm 2 tấm
          </p>
          <p className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
            {formatShootExtraSummary(activePreset.baseShotCount)}
          </p>
        </div>
        <KittySwitch
          checked={shootExtra}
          onCheckedChange={onToggleShootExtra}
          ariaLabel="Bật hoặc tắt chụp thêm 2 tấm"
        />
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
          Gợi ý tạo dáng
        </p>
        <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Gợi ý tạo dáng">
          {POSE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={poseGuide === opt.id}
              onClick={() => onSelectPoseGuide(opt.id)}
              className={cn(
                "min-h-10 cursor-pointer rounded-[var(--kb-radius-control)] border text-xs font-extrabold transition-colors",
                poseGuide === opt.id
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
