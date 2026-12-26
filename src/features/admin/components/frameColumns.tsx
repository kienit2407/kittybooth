"use client";

import { createColumnHelper } from "@tanstack/react-table";
import Link from "next/link";
import { QuickSlotApprovalIcon } from "@/components/icons/QuickSlotApprovalIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { EditRecordIcon } from "@/components/icons/EditRecordIcon";
import { EditSlotsIcon } from "@/components/icons/EditSlotsIcon";
import { PendingBadgeIcon } from "@/components/icons/PendingBadgeIcon";
import { VerifiedBadgeIcon } from "@/components/icons/VerifiedBadgeIcon";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { KittyButton } from "@/components/ui/KittyButton";
import { hasValidApprovalSlots } from "@/features/admin/core/slot-approval";
import type { AdminFrameItem } from "@/features/admin/core/types";
import type { AdminTableFeatures } from "./AdminTableShell";

const helper = createColumnHelper<AdminTableFeatures, AdminFrameItem>();

interface FrameColumnHandlers {
  onEdit: (item: AdminFrameItem) => void;
  onDelete: (item: AdminFrameItem) => void;
  onApprove: (item: AdminFrameItem) => void;
  onVisibility: (item: AdminFrameItem, visible: boolean) => void;
  approvalBusy: "preview" | "bulk" | number | null;
}

export function createFrameColumns({ onEdit, onDelete, onApprove, onVisibility, approvalBusy }: FrameColumnHandlers) {
  return helper.columns([
    helper.display({
      id: "preview",
      header: "Khung",
      cell: ({ row }) => (
        <Link
          href={`/admin/frames/${row.original.id}`}
          className="kb-checkerboard flex h-16 w-12 items-center justify-center overflow-hidden rounded-[var(--kb-radius-sm)] border border-[var(--kb-ink-line)] p-0.5 transition-transform hover:scale-105"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={row.original.thumbnailUrl}
            alt={row.original.name}
            width={48}
            height={64}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </Link>
      ),
    }),
    helper.accessor("name", {
      header: "Tên khung ảnh",
      cell: ({ row }) => (
        <div className="max-w-[240px] min-w-0">
          <p className="truncate font-extrabold text-[var(--kb-ink-deep)]">
            {row.original.name}
          </p>
          <p className="kb-tabular truncate text-xs font-semibold text-[var(--kb-ink-soft)]">
            #{row.original.id} · {row.original.canvasWidth}×
            {row.original.canvasHeight}px
          </p>
        </div>
      ),
    }),
    helper.display({
      id: "category",
      header: "Danh mục",
      cell: ({ row }) => (
        <span className="inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-peach-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--kb-peach-deep)]">
          {row.original.category.name}
        </span>
      ),
    }),
    helper.display({
      id: "slots",
      header: "Slot & Dáng",
      cell: ({ row }) => (
        <div className="kb-tabular space-y-0.5">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            {row.original.slotCount} ô ảnh
          </p>
          <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
            {row.original.frameShape} · {row.original.layoutType}
          </p>
        </div>
      ),
    }),
    helper.accessor("isVerified", {
      header: "Trạng thái",
      cell: ({ row }) =>
        row.original.isVerified ? (
          <span className="inline-flex items-center gap-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-success-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--kb-success)]">
            <VerifiedBadgeIcon className="h-3.5 w-3.5" />
            <span>Đã duyệt</span>
          </span>
        ) : (
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-warning-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--kb-warning)]">
              <PendingBadgeIcon className="h-3.5 w-3.5" />
              <span>Chờ duyệt</span>
            </span>
            {!hasValidApprovalSlots(row.original.slots) && <p className="text-[11px] font-bold text-[var(--kb-warning)]">Cần chỉnh slot</p>}
          </div>
        ),
    }),
    helper.display({
      id: "visibility",
      header: "Hiển thị",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <KittySwitch checked={row.original.isVerified && row.original.isPublished} disabled={!row.original.isVerified || approvalBusy !== null} ariaLabel={`Hiện khung ${row.original.name}`} onCheckedChange={(visible) => onVisibility(row.original, visible)} />
          <span className={`text-xs font-extrabold ${row.original.isVerified && row.original.isPublished ? "text-[var(--kb-success)]" : "text-[var(--kb-ink-soft)]"}`}>
            {row.original.isVerified && row.original.isPublished ? "Hiện" : "Ẩn"}
          </span>
        </div>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Thao tác",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5">
          {!row.original.isVerified && hasValidApprovalSlots(row.original.slots) && (
            <KittyButton size="sm" variant="neutral" className="border-[var(--kb-success)]/30 bg-[var(--kb-success-soft)] px-2.5 text-xs text-[var(--kb-success-edge)]" aria-label={`Duyệt nhanh ${row.original.name}`} disabled={approvalBusy !== null} loading={approvalBusy === row.original.id} leftIcon={<QuickSlotApprovalIcon className="h-3.5 w-3.5" />} onClick={() => onApprove(row.original)}>
              Duyệt nhanh
            </KittyButton>
          )}
          <Link
            href={`/admin/frames/${row.original.id}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] bg-[var(--kb-butter)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-butter-deep)] transition-transform active:translate-y-[2px]"
          >
            <EditSlotsIcon className="h-3.5 w-3.5" />
            <span>Chỉnh Slot</span>
          </Link>
          <KittyButton
            size="sm"
            variant="neutral"
            disabled={approvalBusy !== null}
            aria-label={`Sửa thông tin ${row.original.name}`}
            leftIcon={<EditRecordIcon className="h-3.5 w-3.5" />}
            onClick={() => onEdit(row.original)}
          >
            Sửa
          </KittyButton>
          <KittyButton
            size="sm"
            variant="ghost"
            disabled={approvalBusy !== null}
            aria-label={`Xoá khung ${row.original.name}`}
            className="px-2.5 text-[var(--kb-danger)] hover:bg-[var(--kb-danger-soft)]"
            onClick={() => onDelete(row.original)}
          >
            <DeleteRecordIcon className="h-4 w-4" />
          </KittyButton>
        </div>
      ),
    }),
  ]);
}
