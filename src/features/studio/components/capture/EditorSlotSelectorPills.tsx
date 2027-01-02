"use client";

import { useId } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { hasActiveFaceAr } from "../../core/face-ar-types";
import type { StudioShot } from "../../core/studio-types";

interface EditorSlotSelectorPillsProps {
  slotCount: number;
  selectedSlotIndex: number;
  slotAssignments: Readonly<Record<number, string>>;
  shots: readonly StudioShot[];
  onSelectSlot: (slotIndex: number) => void;
}

export function EditorSlotSelectorPills({
  slotCount,
  selectedSlotIndex,
  slotAssignments,
  shots,
  onSelectSlot,
}: EditorSlotSelectorPillsProps) {
  const groupId = useId();
  const reduced = useReducedMotion();

  if (slotCount <= 1) return null;

  return (
    <LayoutGroup id={groupId}>
      <div
        role="group"
        aria-label="Chọn ô ảnh để áp dụng"
        className="flex flex-wrap items-center gap-1.5"
      >
        {Array.from({ length: slotCount }).map((_, idx) => {
          const shotId = slotAssignments[idx];
          const shot = shotId ? shots.find((s) => s.id === shotId) : undefined;
          const active = selectedSlotIndex === idx;
          const hasAr = Boolean(shot && hasActiveFaceAr(shot.faceAr));
          return (
            <button
              key={idx}
              type="button"
              disabled={!shot}
              aria-pressed={active}
              onClick={() => onSelectSlot(idx)}
              className={cn(
                "relative min-h-8 cursor-pointer whitespace-nowrap rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                active
                  ? "border-transparent text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${groupId}-pill`}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", bounce: 0.2, duration: 0.34 }
                  }
                  className="absolute inset-0 rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] shadow-xs"
                />
              )}
              <span className="relative z-[1]">Ô {idx + 1}</span>
              {hasAr && !active && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 z-[2] size-2 rounded-full bg-[var(--kb-strawberry)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
