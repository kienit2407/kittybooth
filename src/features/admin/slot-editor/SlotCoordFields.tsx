"use client";

import { ResetRotationIcon } from "@/components/icons/ResetRotationIcon";
import { updateSlotField } from "@/features/admin/core/slot-math";
import type { FrameSlot } from "@/lib/frame-slot-schema";

interface SlotCoordFieldsProps {
  slot: FrameSlot;
  slotIndex: number;
  onChange: (next: FrameSlot) => void;
}

const COORD_FIELDS: Array<{ key: "x" | "y" | "w" | "h"; label: string }> = [
  { key: "x", label: "X (trái 0..1)" },
  { key: "y", label: "Y (trên 0..1)" },
  { key: "w", label: "Rộng W (0..1)" },
  { key: "h", label: "Cao H (0..1)" },
];

export function SlotCoordFields({
  slot,
  slotIndex,
  onChange,
}: SlotCoordFieldsProps) {
  return (
    <div className="space-y-3 rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)]/80 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-[var(--kb-ink-deep)] uppercase">
          Thông số Slot #{slotIndex + 1}
        </h3>
        <span className="kb-tabular text-[11px] font-bold text-[var(--kb-ink-soft)]">
          Chuẩn hoá 0..1
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {COORD_FIELDS.map(({ key, label }) => (
          <label key={key} className="block space-y-1">
            <span className="text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
              {label}
            </span>
            <input
              id={`slot-coord-${key}`}
              name={`slotCoord_${key}`}
              type="number"
              step="any"
              min={key === "w" || key === "h" ? 0.02 : 0}
              max={1}
              value={slot[key]}
              onChange={(e) => {
                if (e.target.value.trim() === "") return;
                onChange(updateSlotField(slot, key, Number(e.target.value)));
              }}
              className="kb-tabular min-h-10 w-full rounded-[var(--kb-radius-sm)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-2.5 text-xs font-extrabold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
            />
          </label>
        ))}
      </div>

      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="slot-rotation-input"
            className="text-[11px] font-extrabold text-[var(--kb-ink-soft)]"
          >
            Góc xoay (°)
          </label>
          <button
            type="button"
            onClick={() => onChange(updateSlotField(slot, "rotation", 0))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--kb-radius-sm)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--kb-strawberry-deep)] hover:bg-[var(--kb-strawberry-soft)]"
          >
            <ResetRotationIcon className="h-3.5 w-3.5" />
            <span>Về 0°</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="range"
            min={-180}
            max={180}
            step={0.5}
            value={slot.rotation}
            onChange={(e) =>
              onChange(updateSlotField(slot, "rotation", Number(e.target.value)))
            }
            aria-label="Thanh trượt góc xoay slot"
            className="kb-range flex-1"
          />
          <input
            id="slot-rotation-input"
            type="number"
            min={-180}
            max={180}
            step={0.5}
            value={slot.rotation}
            onChange={(e) =>
              onChange(updateSlotField(slot, "rotation", Number(e.target.value)))
            }
            className="kb-tabular min-h-9 w-20 rounded-[var(--kb-radius-sm)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-2 text-center text-xs font-extrabold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
