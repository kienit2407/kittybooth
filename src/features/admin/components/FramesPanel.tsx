"use client";

import { useTable } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NextPageIcon } from "@/components/icons/NextPageIcon";
import { PrevPageIcon } from "@/components/icons/PrevPageIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type {
  AdminCategoryItem,
  AdminFrameItem,
  AdminFramesResponse,
  AdminFramesSummary,
  PaginationMeta,
} from "@/features/admin/core/types";
import { useAdminDebouncedValue } from "@/features/admin/hooks/useAdminDebouncedValue";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { AdminTableShell, adminTableFeatures } from "./AdminTableShell";
import { createFrameColumns } from "./frameColumns";
import { FrameFormDialog } from "./FrameFormDialog";
import { FramesToolbar } from "./FramesToolbar";

interface FramesPanelProps {
  categories: AdminCategoryItem[];
  onSummaryChange: (summary: AdminFramesSummary) => void;
  onMutated: () => void;
}

export function FramesPanel({
  categories,
  onSummaryChange,
  onMutated,
}: FramesPanelProps) {
  const router = useRouter();
  const [frames, setFrames] = useState<AdminFrameItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
    hasMore: false,
  });
  const [unverifiedCount, setUnverifiedCount] = useState(0);
  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<"all" | "true" | "false">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [shapeFilter, setShapeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminFrameItem | null>(null);
  const [deleting, setDeleting] = useState<AdminFrameItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const debouncedSearch = useAdminDebouncedValue(search, 300);

  const loadFrames = useCallback(async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      is_verified: verifiedFilter,
      page: String(page),
      limit: "20",
    });
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (shapeFilter !== "all") params.set("shape", shapeFilter);
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());

    try {
      const res = await adminFetchJson<AdminFramesResponse>(
        `/api/v1/admin/frames?${params.toString()}`,
      );
      setFrames(res.data);
      setPagination(res.pagination);
      setUnverifiedCount(res.summary.unverifiedCount);
      onSummaryChange(res.summary);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách khung ảnh.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    verifiedFilter,
    page,
    categoryFilter,
    shapeFilter,
    debouncedSearch,
    onSummaryChange,
  ]);

  useEffect(() => {
    void loadFrames();
  }, [loadFrames]);

  async function confirmDelete() {
    if (!deleting || deleteLoading) return;
    setDeleteLoading(true);
    try {
      await adminFetchJson(`/api/v1/admin/frames/${deleting.id}`, {
        method: "DELETE",
      });
      kittyToast.success({
        id: `frame-del-${deleting.id}`,
        title: "Đã xoá khung ảnh",
        description: deleting.name,
      });
      setDeleting(null);
      void loadFrames();
      onMutated();
    } catch (err) {
      kittyToast.error({
        id: "frame-del-err",
        title: "Không thể xoá khung ảnh",
        description:
          err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setDeleteLoading(false);
    }
  }

  const columns = useMemo(
    () =>
      createFrameColumns({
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
    data: frames,
    columns,
  });

  const hasFilters =
    verifiedFilter !== "all" ||
    categoryFilter !== "all" ||
    shapeFilter !== "all" ||
    search.trim().length > 0;

  return (
    <section className="space-y-4">
      <FramesToolbar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        verifiedFilter={verifiedFilter}
        onVerifiedFilterChange={(val) => {
          setVerifiedFilter(val);
          setPage(1);
        }}
        unverifiedCount={unverifiedCount}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        shapeFilter={shapeFilter}
        onShapeFilterChange={(val) => {
          setShapeFilter(val);
          setPage(1);
        }}
        categories={categories}
        onCreateNew={() => {
          setEditing(null);
          setFormOpen(true);
        }}
      />

      <AdminTableShell
        table={table}
        loading={loading}
        error={error}
        onRetry={() => void loadFrames()}
        hasActiveFilters={hasFilters}
        onResetFilters={() => {
          setSearch("");
          setVerifiedFilter("all");
          setCategoryFilter("all");
          setShapeFilter("all");
          setPage(1);
        }}
        emptyTitle="Chưa có khung ảnh nào"
        emptyDescription="Tải khung PNG trong suốt đầu tiên lên R2 để bắt đầu căn chỉnh ô ảnh."
        skeletonRowHeightClass="h-20"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="kb-tabular text-xs font-extrabold text-[var(--kb-ink-soft)]">
              Hiển thị {frames.length} / {pagination.total} khung ảnh · Trang{" "}
              {pagination.page} / {pagination.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <KittyButton
                size="sm"
                variant="neutral"
                disabled={page <= 1 || loading}
                leftIcon={<PrevPageIcon className="h-4 w-4" />}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Trước
              </KittyButton>
              <KittyButton
                size="sm"
                variant="neutral"
                disabled={!pagination.hasMore || loading}
                rightIcon={<NextPageIcon className="h-4 w-4" />}
                onClick={() => setPage((p) => p + 1)}
              >
                Sau
              </KittyButton>
            </div>
          </div>
        }
      />

      <FrameFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        categories={categories}
        editing={editing}
        onSaved={(saved, isNew) => {
          void loadFrames();
          onMutated();
          if (isNew) router.push(`/admin/frames/${saved.id}`);
        }}
      />

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xác nhận xoá khung ảnh?"
        description="Khung ảnh sẽ bị gỡ khỏi danh mục công khai trên KittyBooth."
        confirmLabel="Xoá khung ảnh"
        loading={deleteLoading}
        onConfirm={confirmDelete}
      >
        <p>
          Bạn chắc chắn muốn xoá khung{" "}
          <strong className="font-black text-[var(--kb-ink-deep)]">
            {deleting?.name}
          </strong>
          ?
        </p>
      </AdminDeleteDialog>
    </section>
  );
}
