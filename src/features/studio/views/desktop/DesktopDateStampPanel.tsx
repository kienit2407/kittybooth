"use client";

import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import { STAMP_COLORS } from "../../core/editor-ink";
import type { DateStampConfig, DateStampCorner } from "../../core/editor-types";

const DATE_CORNERS: ReadonlyArray<{ id: DateStampCorner; label: string }> = [
  { id: "bottom-right", label: "Góc phải dưới" },
  { id: "bottom-left", label: "Góc trái dưới" },
  { id: "top-right", label: "Góc phải trên" },
  { id: "top-left", label: "Góc trái trên" },
];


export function DesktopDateStampPanel({
  dateStamp,
  onUpdateDateStamp,
}: {
  dateStamp: DateStampConfig;
  onUpdateDateStamp: (patch: Partial<DateStampConfig>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <div>
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            In ngày chụp
          </p>
          <p className="kb-tabular text-[11px] font-bold text-[var(--kb-ink-soft)]">
            {dateStamp.dateText}
          </p>
        </div>
        <KittySwitch
          checked={dateStamp.enabled}
          ariaLabel="Bật hoặc tắt dấu ngày chụp kiểu film"
          onCheckedChange={(enabled) => onUpdateDateStamp({ enabled })}
        />
      </div>

      {dateStamp.enabled && (
        <>
          <div className="space-y-1.5">
            <label
              htmlFor="kb-desktop-date-text"
              className="block text-xs font-black text-[var(--kb-ink-deep)]"
            >
              Nội dung ngày chụp
            </label>
            <input
              id="kb-desktop-date-text"
              name="dateStampText"
              type="text"
              maxLength={20}
              value={dateStamp.dateText}
              onChange={(e) => onUpdateDateStamp({ dateText: e.target.value })}
              className="kb-tabular h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)]"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Vị trí dấu ngày</p>
            <div className="grid grid-cols-2 gap-1.5">
              {DATE_CORNERS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => onUpdateDateStamp({ corner: pos.id })}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 text-left text-xs font-extrabold",
                    dateStamp.corner === pos.id
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
                  )}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Màu chữ ngày</p>
            <div className="flex items-center gap-2">
              {STAMP_COLORS.map(({ value: hex, label }) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Màu mực ${label}`}
                  onClick={() => onUpdateDateStamp({ color: hex })}
                  className={cn(
                    "h-11 w-11 cursor-pointer rounded-full border-2",
                    dateStamp.color === hex
                      ? "scale-110 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line-strong)]",
                  )}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
