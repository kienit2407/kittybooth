"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { EditRecordIcon } from "@/components/icons/EditRecordIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { AdminCategoryItem } from "@/features/admin/core/types";
import type { AdminTableFeatures } from "./AdminTableShell";

const helper = createColumnHelper<AdminTableFeatures, AdminCategoryItem>();

interface CategoryColumnHandlers {
  onEdit: (item: AdminCategoryItem) => void;
  onDelete: (item: AdminCategoryItem) => void;
}

export function createCategoryColumns({
  onEdit,
  onDelete,
}: CategoryColumnHandlers) {
  return helper.columns([
    helper.accessor("sortOrder", {
      header: "Thứ tự",
      cell: ({ row }) => (
        <span className="kb-tabular inline-flex h-8 w-8 items-center justify-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-paper-grid)] text-xs font-black text-[var(--kb-ink-deep)]">
          {row.original.sortOrder}
        </span>
      ),
    }),
    helper.accessor("name", {
      header: "Danh mục",
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-extrabold text-[var(--kb-ink-deep)]">
            {row.original.name}
          </p>
          <p className="truncate text-xs font-semibold text-[var(--kb-ink-soft)]">
            /{row.original.slug}
          </p>
        </div>
      ),
    }),
    helper.accessor("frameCount", {
      header: "Số khung ảnh",
      cell: ({ row }) => (
        <div className="kb-tabular flex items-center gap-2">
          <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-sky-soft)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-sky-deep)]">
            {row.original.frameCount} khung
          </span>
          {row.original.unverifiedCount > 0 && (
            <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-warning-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--kb-warning)]">
              {row.original.unverifiedCount} chưa duyệt
            </span>
          )}
        </div>
      ),
    }),
    helper.accessor("isActive", {
      header: "Hiển thị",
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
      cell: ({ row }) => {
        const item = row.original;
        const locked = item.frameCount > 0;

        return (
          <div className="flex items-center justify-end gap-2">
            <KittyButton
              size="sm"
              variant="neutral"
              leftIcon={<EditRecordIcon className="h-3.5 w-3.5" />}
              onClick={() => onEdit(item)}
            >
              Sửa
            </KittyButton>
            <KittyButton
              size="sm"
              variant="ghost"
              disabled={locked}
              aria-label={
                locked
                  ? `Không thể xoá vì còn ${item.frameCount} khung ảnh`
                  : `Xoá danh mục ${item.name}`
              }
              leftIcon={<DeleteRecordIcon className="h-3.5 w-3.5" />}
              className={
                locked
                  ? "text-[var(--kb-ink-muted)]"
                  : "text-[var(--kb-danger)] hover:bg-[var(--kb-danger-soft)]"
              }
              onClick={() => onDelete(item)}
            >
              Xoá
            </KittyButton>
          </div>
        );
      },
    }),
  ]);
}
