"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { EditRecordIcon } from "@/components/icons/EditRecordIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import {
  FACE_ACCESSORY_ZONE_LABELS,
  FACE_ACCESSORY_ZONES,
  type FaceAccessoryItem,
  type FaceAccessoryZone,
} from "@/features/studio/core/face-ar-types";
import { cn } from "@/lib/utils";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { FaceAccessoryFormDialog } from "./FaceAccessoryFormDialog";

export function FaceAccessoriesAdminPanel() {
  const [items, setItems] = useState<FaceAccessoryItem[]>([]);
  const [zoneFilter, setZoneFilter] = useState<"all" | FaceAccessoryZone>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<FaceAccessoryItem | null>(null);
  const [deleting, setDeleting] = useState<FaceAccessoryItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const filterGroupId = useId();
  const reduced = useReducedMotion();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetchJson<{ data: FaceAccessoryItem[] }>(
        "/api/v1/admin/face-accessories",
      );
      setItems(res.data);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách phụ kiện AR.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () =>
      zoneFilter === "all"
        ? items
        : items.filter((item) => item.zone === zoneFilter),
    [items, zoneFilter],
  );

  const handleToggleActive = async (item: FaceAccessoryItem) => {
    const next = !item.isActive;
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, isActive: next } : x)),
    );
    try {
      await adminFetchJson(`/api/v1/admin/face-accessories/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next }),
      });
      kittyToast.success({
        id: `acc-toggle-${item.id}`,
        title: next ? `Đã bật "${item.name}"` : `Đã ẩn "${item.name}"`,
      });
    } catch {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, isActive: !next } : x)),
      );
      kittyToast.error({ id: "acc-toggle-err", title: "Không thể đổi trạng thái" });
    }
  };

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await adminFetchJson(`/api/v1/admin/face-accessories/${deleting.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((x) => x.id !== deleting.id));
      kittyToast.success({ id: "acc-del", title: `Đã xóa "${deleting.name}"` });
      setDeleting(null);
    } catch (err) {
      kittyToast.error({
        id: "acc-del-err",
        title: "Không thể xóa phụ kiện",
        description: err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4">
        <div>
          <h2 className="text-base font-black text-[var(--kb-ink-deep)]">
            Phụ kiện 3D & Face-Mesh ({items.length})
          </h2>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Thêm tệp .glb / .png, căn vị trí trực tiếp trên mô hình 3 góc quay và bật/tắt hiển thị trên Studio.
          </p>
        </div>
        <KittyButton
          size="sm"
          leftIcon={<AddItemIcon className="size-4" />}
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          Thêm phụ kiện mới
        </KittyButton>
      </div>

      <LayoutGroup id={filterGroupId}>
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...FACE_ACCESSORY_ZONES] as const).map((z) => {
            const active = zoneFilter === z;
            const count =
              z === "all" ? items.length : items.filter((i) => i.zone === z).length;
            return (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={cn(
                  "relative inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--kb-radius-pill)] border px-3.5 text-xs font-extrabold transition-colors",
                  active
                    ? "border-transparent text-[var(--kb-strawberry-fg)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${filterGroupId}-pill`}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", bounce: 0.2, duration: 0.34 }
                    }
                    className="absolute inset-0 rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)]"
                  />
                )}
                <span className="relative z-[1]">
                  {z === "all" ? "Tất cả" : FACE_ACCESSORY_ZONE_LABELS[z]}
                </span>
                <span className="kb-tabular relative z-[1] rounded-full bg-black/10 px-1.5 py-0.5 text-[10px]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="kb-skeleton aspect-square rounded-[var(--kb-radius-card)]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[var(--kb-radius-card)] border border-[var(--kb-danger-edge)] bg-[var(--kb-surface-card)] p-6 text-center">
          <p className="text-sm font-extrabold text-[var(--kb-danger-edge)]">{error}</p>
          <KittyButton
            variant="neutral"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="size-4" />}
            onClick={() => void load()}
          >
            Thử lại
          </KittyButton>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-xs"
            >
              <div className="relative aspect-square bg-[var(--kb-paper)]">
                {item.thumbnailUrl ? (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-black text-[var(--kb-ink-soft)]">
                    {item.renderMode.toUpperCase()}
                  </div>
                )}
                <span className="absolute top-2 left-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/75 px-2 py-0.5 text-[10px] font-black text-[var(--kb-surface-card)]">
                  {item.renderMode === "glb_3d"
                    ? "3D GLB"
                    : item.renderMode === "face_mesh"
                      ? "Lưới mặt"
                      : "2.5D PNG"}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
                      {item.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                      {FACE_ACCESSORY_ZONE_LABELS[item.zone]}
                    </p>
                  </div>
                  <KittySwitch
                    checked={item.isActive}
                    onCheckedChange={() => void handleToggleActive(item)}
                    ariaLabel={`Bật hoặc tắt ${item.name}`}
                  />
                </div>

                <div className="flex items-center justify-end gap-1.5 border-t border-[var(--kb-ink-line)] pt-2">
                  <KittyButton
                    size="sm"
                    variant="neutral"
                    leftIcon={<EditRecordIcon className="size-3.5" />}
                    onClick={() => {
                      setEditing(item);
                      setDialogOpen(true);
                    }}
                  >
                    Căn chỉnh
                  </KittyButton>
                  <KittyButton
                    size="sm"
                    variant="danger"
                    aria-label={`Xóa ${item.name}`}
                    onClick={() => setDeleting(item)}
                  >
                    <DeleteRecordIcon className="size-3.5" />
                  </KittyButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <FaceAccessoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        onSaved={(saved, isNew) => {
          setItems((prev) =>
            isNew ? [saved, ...prev] : prev.map((x) => (x.id === saved.id ? saved : x)),
          );
        }}
      />

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xóa phụ kiện AR?"
        description="Phụ kiện và tệp lưu trên Cloudflare R2 sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa phụ kiện"
        loading={deleteBusy}
        onConfirm={() => void confirmDelete()}
      >
        <p className="text-sm font-bold text-[var(--kb-ink-deep)]">
          Xóa phụ kiện &ldquo;{deleting?.name}&rdquo;?
        </p>
      </AdminDeleteDialog>
    </div>
  );
}
