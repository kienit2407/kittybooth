"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { KittySwitch } from "@/components/ui/KittySwitch";
import {
  CAPTURE_LAYOUT_PRESETS,
  type CaptureLayoutPresetId,
  type PoseGuideMode,
} from "../../core/studio-types";
import { cn } from "@/lib/utils";

interface FlowLayoutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
];

export function FlowLayoutSheet({
  open,
  onOpenChange,
  layoutPreset,
  shootExtra,
  poseGuide,
  onSelectLayout,
  onToggleShootExtra,
  onSelectPoseGuide,
}: FlowLayoutSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Bố cục ảnh"
      description="Chọn cách xếp ảnh. Bạn vẫn có thể đổi khung sau khi chụp."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          {CAPTURE_LAYOUT_PRESETS.map((preset) => {
            const active = preset.id === layoutPreset;
            const total = shootExtra ? preset.extraShotCount : preset.baseShotCount;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectLayout(preset.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-[var(--kb-radius-tile)] border-2 p-3 text-center transition-all",
                  active
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] hover:bg-[var(--kb-paper-grid)]/60",
                )}
              >
                <span aria-hidden className="mb-2 grid h-14 gap-0.5 rounded-sm bg-kb-ink p-1" style={{gridTemplateColumns: preset.id === "1x4" ? "1fr" : "1fr 1fr", width: preset.id === "1x4" ? 24 : 46}}>
                  {Array.from({length:preset.baseShotCount}, (_,i) => <span key={i} className="rounded-xs bg-kb-paper"/>)}
                </span>
                <span className="text-base font-black text-[var(--kb-ink-deep)]">
                  {preset.id}
                </span>
                <span className="mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
                  {preset.description}
                </span>
                <span className="kb-tabular mt-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-strawberry-deep)]">
                  {total} tấm
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/65 p-3.5">
          <div>
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Chụp thêm hai tấm
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--kb-ink-soft)]">
              Chụp thêm 2 tấm dự phòng (6–8 tấm) để tự do chọn khoảnh khắc xinh
              nhất vào khung ảnh.
            </p>
          </div>
          <KittySwitch
            checked={shootExtra}
            onCheckedChange={onToggleShootExtra}
            ariaLabel="Bật hoặc tắt chụp thêm"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Gợi ý tạo dáng
          </p>
          <div className="grid grid-cols-4 gap-2">
            {POSE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectPoseGuide(opt.id)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-[var(--kb-radius-control)] border text-xs font-extrabold transition-colors",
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
    </KittySheet>
  );
}
