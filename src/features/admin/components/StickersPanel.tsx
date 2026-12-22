"use client";

import { useTable } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySelect } from "@/components/ui/KittySelect";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type {
  AdminStickerItem,
  AdminStickersResponse,
} from "@/features/admin/core/types";
import { useAdminDebouncedValue } from "@/features/admin/hooks/useAdminDebouncedValue";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { AdminTableShell, adminTableFeatures } from "./AdminTableShell";
import { createStickerColumns } from "./stickerColumns";
import { StickerFormDialog } from "./StickerFormDialog";

interface StickersPanelProps {
  onCountChange?: (count: number) => void;
}

export function StickersPanel({ onCountChange }: StickersPanelProps) {
  const [stickers, setStickers] = useState<AdminStickerItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminStickerItem | null>(null);
  const [deleting, setDeleting] = useState<AdminStickerItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const debouncedSearch = useAdminDebouncedValue(search, 300);

  const loadStickers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());

    try {
      const res = await adminFetchJson<AdminStickersResponse>(
        `/api/v1/admin/stickers?${params.toString()}`,
      );
      setStickers(res.data);
      setCategories(res.categories);
      if (categoryFilter === "all" && !debouncedSearch.trim()) {
        onCountChange?.(res.data.length);
      }
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách sticker.",
      );
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, debouncedSearch, onCountChange]);

  useEffect(() => {
    void loadStickers();
  }, [loadStickers]);

  async function confirmDelete() {
    if (!deleting || deleteLoading) return;
    setDeleteLoading(true);
    try {
      await adminFetchJson(`/api/v1/admin/stickers/${deleting.id}`, {
        method: "DELETE",
      });
      kittyToast.success({
        id: `sticker-del-${deleting.id}`,
        title: "Đã xoá sticker",
        description: deleting.name,
      });
      setDeleting(null);
      void loadStickers();
    } catch (err) {
      kittyToast.error({
        id: "sticker-del-err",
        title: "Không thể xoá sticker",
        description:
          err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setDeleteLoading(false);
    }
  }

  const columns = useMemo(
    () =>
      createStickerColumns({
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
    data: stickers,
    columns,
  });

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "Tất cả nhóm sticker" },
      ...categories.map((cat) => ({
        value: cat,
        label: cat.charAt(0).toUpperCase() + cat.slice(1),
      })),
    ],
    [categories],
  );

  const hasFilters = categoryFilter !== "all" || search.trim().length > 0;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
            <input
              id="admin-stickers-search"
              name="stickersSearch"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên sticker..."
              className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3.5 pl-10 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
            />
          </div>

          <div className="w-52">
            <KittySelect
              value={categoryFilter}
              onValueChange={setCategoryFilter}
              options={categoryOptions}
              ariaLabel="Lọc theo nhóm sticker"
            />
          </div>
        </div>

        <KittyButton
          size="sm"
          leftIcon={<AddItemIcon className="h-4 w-4" />}
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Thêm Sticker
        </KittyButton>
      </div>

      <AdminTableShell
        table={table}
        loading={loading}
        error={error}
        onRetry={() => void loadStickers()}
        hasActiveFilters={hasFilters}
        onResetFilters={() => {
          setSearch("");
          setCategoryFilter("all");
        }}
        emptyTitle="Chưa có sticker nào"
        emptyDescription="Tải sticker SVG/PNG/WebP lên R2 để người dùng trang trí ảnh trong Studio."
        emptyAction={
          <KittyButton
            size="sm"
            leftIcon={<AddItemIcon className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Thêm Sticker đầu tiên
          </KittyButton>
        }
      />

      <StickerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editing={editing}
        onSaved={() => void loadStickers()}
      />

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xác nhận xoá Sticker?"
        description="Sticker sẽ bị gỡ khỏi danh mục Studio ngay lập tức."
        confirmLabel="Xoá Sticker"
        loading={deleteLoading}
        onConfirm={confirmDelete}
      >
        <p>
          Bạn chắc chắn muốn xoá sticker{" "}
          <strong className="font-black text-[var(--kb-ink-deep)]">
            {deleting?.name}
          </strong>
          ?
        </p>
      </AdminDeleteDialog>
    </section>
  );
}
