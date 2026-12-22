"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { EditRecordIcon } from "@/components/icons/EditRecordIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { AdminStickerItem } from "@/features/admin/core/types";
import type { AdminTableFeatures } from "./AdminTableShell";

const helper = createColumnHelper<AdminTableFeatures, AdminStickerItem>();

interface StickerColumnHandlers {
  onEdit: (item: AdminStickerItem) => void;
  onDelete: (item: AdminStickerItem) => void;
}

export function createStickerColumns({
  onEdit,
  onDelete,
}: StickerColumnHandlers) {
  return helper.columns([
    helper.display({
      id: "preview",
      header: "Xem trước",
      cell: ({ row }) => (
        <div className="kb-checkerboard flex h-12 w-12 items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] p-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={row.original.imageUrl}
            alt={row.original.name}
            width={48}
            height={48}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ),
    }),
    helper.accessor("name", {
      header: "Tên Sticker",
      cell: ({ row }) => (
        <p className="max-w-xs truncate font-extrabold text-[var(--kb-ink-deep)]">
          {row.original.name}
        </p>
      ),
    }),
    helper.accessor("category", {
      header: "Nhóm",
      cell: ({ row }) => (
        <span className="inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-lavender-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--kb-lavender-deep)] capitalize">
          {row.original.category}
        </span>
      ),
    }),
    helper.accessor("sortOrder", {
      header: "Thứ tự",
      cell: ({ row }) => (
        <span className="kb-tabular text-xs font-black text-[var(--kb-ink-soft)]">
          #{row.original.sortOrder}
        </span>
      ),
    }),
    helper.accessor("isActive", {
      header: "Trạng thái",
      cell: ({ row }) => (
        <span
          className={
            row.original.isActive
              ? "inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-success-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--kb-success)]"
              : "inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)] px-2.5 py-1 text-xs font-extrabold text-[var(--kb-ink-soft)]"
          }
        >
          {row.original.isActive ? "Đang bật" : "Đang ẩn"}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Thao tác",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          <KittyButton
            size="sm"
            variant="neutral"
            leftIcon={<EditRecordIcon className="h-3.5 w-3.5" />}
            onClick={() => onEdit(row.original)}
          >
            Sửa
          </KittyButton>
          <KittyButton
            size="sm"
            variant="ghost"
            leftIcon={<DeleteRecordIcon className="h-3.5 w-3.5" />}
            className="text-[var(--kb-danger)] hover:bg-[var(--kb-danger-soft)]"
            onClick={() => onDelete(row.original)}
          >
            Xoá
          </KittyButton>
        </div>
      ),
    }),
  ]);
}
