"use client";

import { useState } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import {
  POSE_CATEGORY_LABELS,
  POSE_FILTER_OPTIONS,
  type PoseFilterCategory,
} from "../../core/pose-catalog";
import type { PoseGuideMode } from "../../core/studio-types";
import { useStudioPoses } from "../../hooks/useStudioPoses";

interface PosePickerContentProps {
  poseGuide: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPose: (mode: PoseFilterCategory, poseId: string) => void;
  onTurnOff: () => void;
  gridClassName?: string;
}

export function PosePickerContent({
  poseGuide,
  selectedPoseId,
  onSelectPose,
  onTurnOff,
  gridClassName = "grid-cols-2 gap-2.5",
}: PosePickerContentProps) {
  const [activeTab, setActiveTab] = useState<PoseFilterCategory>(() =>
    poseGuide === "off" ? "all" : poseGuide,
  );
  const { allItems, loading } = useStudioPoses("all");

  const visibleItems =
    activeTab === "all"
      ? allItems
      : allItems.filter((item) => item.category === activeTab);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Chọn nhóm gợi ý tạo dáng"
          className="flex min-w-0 flex-1 flex-wrap gap-1.5"
        >
          {POSE_FILTER_OPTIONS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "min-h-8 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 text-[11.5px] font-extrabold transition-colors sm:min-h-9 sm:px-3 sm:text-xs",
                  active
                    ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && visibleItems.length === 0 ? (
        <div className={cn("grid", gridClassName)}>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="kb-skeleton aspect-[4/3] rounded-[var(--kb-radius-tile)]" />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center">
          <p className="text-xs font-extrabold text-[var(--kb-ink-soft)]">
            Nhóm này chưa có ảnh mẫu, hãy chọn tab &ldquo;Tất cả&rdquo;.
          </p>
        </div>
      ) : (
        <div className={cn("grid", gridClassName)}>
          {visibleItems.map((pose) => {
            const isSelected =
              poseGuide !== "off" &&
              (selectedPoseId === pose.id ||
                (!selectedPoseId && visibleItems[0]?.id === pose.id && poseGuide === activeTab));
            return (
              <button
                key={pose.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPose(activeTab, pose.id)}
                className={cn(
                  "group flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-all active:scale-[0.98]",
                  isSelected
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/35 shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
                )}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[var(--kb-paper)] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pose.imageUrl}
                    alt={pose.title}
                    className="size-full rounded-[6px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-1 left-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/90 px-1.5 py-0.5 text-[9px] font-black text-[var(--kb-ink-deep)]">
                    {POSE_CATEGORY_LABELS[pose.category]}
                  </span>
                </div>
                <p className="mt-1.5 truncate px-0.5 text-xs font-extrabold text-[var(--kb-ink-deep)]">
                  {pose.title}
                </p>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-[var(--kb-ink-line)] pt-2.5">
        <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
          Ảnh mẫu hiển thị gọn ở góc camera, bấm để phóng to.
        </p>
        <KittyButton
          variant="neutral"
          size="sm"
          disabled={poseGuide === "off"}
          onClick={onTurnOff}
          className="shrink-0"
        >
          Tắt gợi ý
        </KittyButton>
      </div>
    </div>
  );
}
