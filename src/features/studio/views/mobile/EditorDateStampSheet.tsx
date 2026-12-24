"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  DATE_STAMP_BACKDROPS,
  DATE_STAMP_CORNERS,
  STAMP_COLORS,
} from "../../core/editor-ink";
import type { DateStampConfig } from "../../core/editor-types";

interface EditorDateStampSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateStamp: DateStampConfig;
  onUpdateDateStamp: (patch: Partial<DateStampConfig>) => void;
}

export function EditorDateStampSheet({
  open,
  onOpenChange,
  dateStamp,
  onUpdateDateStamp,
}: EditorDateStampSheetProps) {
  const activeBackdrop = dateStamp.backdrop ?? "pill";
  const hasCustomPos =
    typeof dateStamp.customX === "number" && typeof dateStamp.customY === "number";

  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      allowPreviewInteraction
      open={open}
      onOpenChange={onOpenChange}
      title="Ngày chụp"
      description="Chọn kiểu nổi, vị trí hoặc kéo trực tiếp trên ảnh."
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
            Kiểu nổi chữ ngày
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DATE_STAMP_BACKDROPS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={activeBackdrop === item.id}
                onClick={() =>
                  onUpdateDateStamp({ backdrop: item.id, enabled: true })
                }
                className={cn(
                  "min-h-10 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-2 text-xs font-extrabold",
                  activeBackdrop === item.id
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/50 text-[var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Vị trí góc trên khung
            </p>
            {hasCustomPos && (
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)]">
                Vị trí tự kéo
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DATE_STAMP_CORNERS.map((corner) => {
              const active = !hasCustomPos && dateStamp.corner === corner.id;
              return (
                <button
                  key={corner.id}
                  type="button"
                  aria-pressed={active}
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
          <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
            Kéo trực tiếp tem ngày trên ảnh để né họa tiết khung.
          </p>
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
