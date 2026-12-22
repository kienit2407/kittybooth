"use client";

import { useTable } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type { AdminCategoryItem } from "@/features/admin/core/types";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { AdminTableShell, adminTableFeatures } from "./AdminTableShell";
import { createCategoryColumns } from "./categoryColumns";
import { CategoryFormDialog } from "./CategoryFormDialog";

interface CategoriesPanelProps {
  categories: AdminCategoryItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function CategoriesPanel({
  categories,
  loading,
  error,
  onRefresh,
}: CategoriesPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [deleting, setDeleting] = useState<AdminCategoryItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function confirmDelete() {
    if (!deleting || deleteLoading) return;
    setDeleteLoading(true);

    try {
      await adminFetchJson(`/api/v1/admin/categories/${deleting.id}`, {
        method: "DELETE",
      });
      kittyToast.success({
        id: `cat-deleted-${deleting.id}`,
        title: "Đã xoá danh mục",
        description: deleting.name,
      });
      setDeleting(null);
      onRefresh();
    } catch (err) {
      kittyToast.error({
        id: "cat-delete-err",
        title: "Không thể xoá danh mục",
        description:
          err instanceof AdminApiError
            ? err.message
            : "Vui lòng kiểm tra lại và thử sau.",
      });
    } finally {
      setDeleteLoading(false);
    }
  }

  const columns = useMemo(
    () =>
      createCategoryColumns({
        onEdit: (item) => {
          setEditing(item);
          setFormOpen(true);
        },
        onDelete: (item) => setDeleting(item),
      }),
    [],
  );

  const table = useTable({
    features: adminTableFeatures,
    data: categories,
    columns,
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]">
        <div>
          <h2 className="text-base font-black text-[var(--kb-ink-deep)]">
            Danh mục khung ảnh ({categories.length})
          </h2>
          <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
            Danh mục đang chứa khung ảnh sẽ được khoá nút xoá để bảo toàn dữ
            liệu Studio.
          </p>
        </div>

        <KittyButton
          size="sm"
          leftIcon={<AddItemIcon className="h-4 w-4" />}
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Thêm danh mục
        </KittyButton>
      </div>

      <AdminTableShell
        table={table}
        loading={loading}
        error={error}
        onRetry={onRefresh}
        hasActiveFilters={false}
        emptyTitle="Chưa có danh mục nào"
        emptyDescription="Tạo danh mục đầu tiên để phân loại khung ảnh trên KittyBooth."
        emptyAction={
          <KittyButton
            size="sm"
            leftIcon={<AddItemIcon className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Tạo danh mục đầu tiên
          </KittyButton>
        }
      />

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editing={editing}
        onSaved={() => onRefresh()}
      />

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xác nhận xoá danh mục?"
        description="Thao tác này không thể hoàn tác sau khi xoá khỏi Neon PostgreSQL."
        confirmLabel="Xoá danh mục"
        loading={deleteLoading}
        onConfirm={confirmDelete}
      >
        <p>
          Bạn chắc chắn muốn xoá danh mục{" "}
          <strong className="font-black text-[var(--kb-ink-deep)]">
            {deleting?.name}
          </strong>{" "}
          (<code className="text-xs">/{deleting?.slug}</code>)?
        </p>
      </AdminDeleteDialog>
    </section>
  );
}
