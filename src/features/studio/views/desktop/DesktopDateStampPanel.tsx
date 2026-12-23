"use client";

import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  DATE_STAMP_BACKDROPS,
  DATE_STAMP_CORNERS,
  STAMP_COLORS,
} from "../../core/editor-ink";
import type { DateStampConfig } from "../../core/editor-types";

export function DesktopDateStampPanel({
  dateStamp,
  onUpdateDateStamp,
}: {
  dateStamp: DateStampConfig;
  onUpdateDateStamp: (patch: Partial<DateStampConfig>) => void;
}) {
  const activeBackdrop = dateStamp.backdrop ?? "pill";
  const hasCustomPos =
    typeof dateStamp.customX === "number" && typeof dateStamp.customY === "number";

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
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Kiểu nổi chữ ngày</p>
            <div className="grid grid-cols-3 gap-1.5">
              {DATE_STAMP_BACKDROPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={activeBackdrop === item.id}
                  onClick={() => onUpdateDateStamp({ backdrop: item.id })}
                  className={cn(
                    "min-h-10 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-2 text-xs font-extrabold",
                    activeBackdrop === item.id
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-[var(--kb-ink-deep)]">Vị trí dấu ngày</p>
              {hasCustomPos && (
                <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)]">
                  Vị trí tự kéo
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DATE_STAMP_CORNERS.map((pos) => {
                const active = !hasCustomPos && dateStamp.corner === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateDateStamp({ corner: pos.id })}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 text-left text-xs font-extrabold",
                      active
                        ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                        : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
                    )}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
              Kéo trực tiếp tem ngày trên ảnh để tránh họa tiết khung.
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Màu chữ ngày</p>
            <div className="flex flex-wrap items-center gap-2 p-1">
              {STAMP_COLORS.map(({ value: hex, label }) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Màu mực ${label}`}
                  onClick={() => onUpdateDateStamp({ color: hex })}
                  className={cn(
                    "size-9 cursor-pointer rounded-full border-2 transition-transform",
                    dateStamp.color === hex
                      ? "scale-105 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)] ring-offset-1 ring-offset-[var(--kb-paper)]"
                      : "border-[var(--kb-ink-line-strong)] hover:scale-105",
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
