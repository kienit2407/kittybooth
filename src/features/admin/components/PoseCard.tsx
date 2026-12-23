"use client";

import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { KittySelect } from "@/components/ui/KittySelect";
import type { AdminPoseItem } from "@/features/admin/core/types";
import {
  POSE_CATEGORIES,
  POSE_CATEGORY_LABELS,
  type PoseCategory,
} from "@/features/studio/core/pose-catalog";
import { cn } from "@/lib/utils";

interface PoseCardProps {
  pose: AdminPoseItem;
  busy: boolean;
  onToggleActive: (pose: AdminPoseItem) => void;
  onChangeCategory: (pose: AdminPoseItem, nextCategory: PoseCategory) => void;
  onRequestDelete: (pose: AdminPoseItem) => void;
}

const CATEGORY_SELECT_OPTIONS = POSE_CATEGORIES.map((cat) => ({
  value: cat,
  label: POSE_CATEGORY_LABELS[cat],
}));

export function PoseCard({
  pose,
  busy,
  onToggleActive,
  onChangeCategory,
  onRequestDelete,
}: PoseCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5 shadow-[var(--kb-shadow-soft)] transition-opacity",
        !pose.isActive && "opacity-75",
      )}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[calc(var(--kb-radius-card)-8px)] border border-[var(--kb-ink-line)]/80 bg-[var(--kb-paper)] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pose.imageUrl}
          alt={pose.title}
          className="h-full w-full rounded-[4px] object-contain shadow-[var(--kb-print-shadow)]"
        />
        <span
          className={cn(
            "absolute top-2 left-2 rounded-[var(--kb-radius-pill)] px-2.5 py-0.5 text-[10px] font-black",
            pose.isActive
              ? "bg-[var(--kb-success-soft)] text-[var(--kb-success-edge)]"
              : "bg-[var(--kb-paper-deep)] text-[var(--kb-ink-soft)]",
          )}
        >
          {pose.isActive ? "Đang bật" : "Đang ẩn"}
        </span>
      </div>

      <div className="mt-2.5 space-y-2 px-0.5">
        <p className="truncate text-sm font-extrabold text-[var(--kb-ink-deep)]">
          {pose.title}
        </p>

        <KittySelect
          value={pose.category}
          onValueChange={(next) => onChangeCategory(pose, next as PoseCategory)}
          options={CATEGORY_SELECT_OPTIONS}
          ariaLabel={`Đổi nhóm cho ${pose.title}`}
          disabled={busy}
          className="min-h-9 w-full px-2.5 text-xs"
        />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => onToggleActive(pose)}
            className={cn(
              "min-h-9 flex-1 cursor-pointer rounded-[var(--kb-radius-control)] border text-xs font-extrabold transition-colors disabled:opacity-50",
              pose.isActive
                ? "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
                : "border-[var(--kb-mint-deep)] bg-[var(--kb-mint-soft)] text-[var(--kb-mint-deep)]",
            )}
          >
            {pose.isActive ? "Ẩn dáng" : "Bật hiển thị"}
          </button>

          <button
            type="button"
            disabled={busy}
            aria-label={`Xóa pose ${pose.title}`}
            onClick={() => onRequestDelete(pose)}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-danger-line)] bg-[var(--kb-danger-soft)] text-[var(--kb-danger-edge)] transition-colors hover:border-[var(--kb-danger)] disabled:opacity-50"
          >
            <DeleteRecordIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
