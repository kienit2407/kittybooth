"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import type { DateStampConfig, DateStampCorner } from "../../core/editor-types";

interface EditorDateStampSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateStamp: DateStampConfig;
  onUpdateDateStamp: (patch: Partial<DateStampConfig>) => void;
}

const CORNERS: ReadonlyArray<{ id: DateStampCorner; label: string }> = [
  { id: "bottom-right", label: "Góc dưới phải" },
  { id: "bottom-left", label: "Góc dưới trái" },
  { id: "top-right", label: "Góc trên phải" },
  { id: "top-left", label: "Góc trên trái" },
];

const STAMP_COLORS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Cam phim", value: "#FF8A3D" },
  { label: "Vàng cổ điển", value: "#F6C959" },
  { label: "Trắng kem", value: "#FFFDF7" },
  { label: "Hồng dâu", value: "#EE6C7F" },
  { label: "Mực đậm", value: "#352824" },
];

export function EditorDateStampSheet({
  open,
  onOpenChange,
  dateStamp,
  onUpdateDateStamp,
}: EditorDateStampSheetProps) {
  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Tem ngày chụp máy phim"
      description="In dấu ngày kiểu máy ảnh phim (DD.MM.YYYY) lên viền khung ảnh"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
          <div>
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Hiển thị tem ngày chụp
            </p>
            <p className="kb-tabular text-xs font-bold text-[var(--kb-ink-soft)]">
              Mẫu hiện tại: {dateStamp.dateText}
            </p>
          </div>
          <KittySwitch
            checked={dateStamp.enabled}
            onCheckedChange={(enabled) => onUpdateDateStamp({ enabled })}
            ariaLabel="Bật hoặc tắt tem ngày chụp"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="kb-date-stamp-text"
            className="text-xs font-black text-[var(--kb-ink-deep)]"
          >
            Nội dung ngày (DD.MM.YYYY)
          </label>
          <input
            id="kb-date-stamp-text"
            type="text"
            maxLength={20}
            value={dateStamp.dateText}
            onChange={(e) =>
              onUpdateDateStamp({ dateText: e.target.value, enabled: true })
            }
            className="kb-tabular h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-sm font-bold text-[var(--kb-ink-deep)]"
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Vị trí góc trên khung
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CORNERS.map((corner) => {
              const active = dateStamp.corner === corner.id;
              return (
                <button
                  key={corner.id}
                  type="button"
                  onClick={() =>
                    onUpdateDateStamp({ corner: corner.id, enabled: true })
                  }
                  className={cn(
                    "min-h-10 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 text-xs font-extrabold",
                    active
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 text-[var(--kb-strawberry-deep)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
                  )}
                >
                  {corner.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Màu mực tem ngày
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {STAMP_COLORS.map((swatch) => {
              const active = dateStamp.color === swatch.value;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() =>
                    onUpdateDateStamp({ color: swatch.value, enabled: true })
                  }
                  className={cn(
                    "flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border-2 px-2.5 text-xs font-extrabold",
                    active
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 text-[var(--kb-ink-deep)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)]",
                  )}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-[var(--kb-ink-line-strong)]"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </KittySheet>
  );
}
