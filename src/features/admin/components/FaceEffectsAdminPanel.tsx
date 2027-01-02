"use client";

import { useCallback, useEffect, useState } from "react";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { EditRecordIcon } from "@/components/icons/EditRecordIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type { FaceEffectItem } from "@/features/studio/core/face-ar-types";
import { FaceEffectPreviewIllustration } from "@/features/studio/components/capture/FaceEffectPreviewIllustration";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { FaceEffectFormDialog } from "./FaceEffectFormDialog";

export function FaceEffectsAdminPanel() {
  const [items, setItems] = useState<FaceEffectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<FaceEffectItem | null>(null);
  const [deleting, setDeleting] = useState<FaceEffectItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetchJson<{ data: FaceEffectItem[] }>(
        "/api/v1/admin/face-effects",
      );
      setItems(res.data);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách hiệu ứng.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleActive = async (item: FaceEffectItem) => {
    const next = !item.isActive;
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, isActive: next } : x)),
    );
    try {
      await adminFetchJson(`/api/v1/admin/face-effects/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next }),
      });
      kittyToast.success({
        id: `fx-toggle-${item.id}`,
        title: next ? `Đã bật "${item.name}"` : `Đã ẩn "${item.name}"`,
      });
    } catch {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, isActive: !next } : x)),
      );
      kittyToast.error({ id: "fx-toggle-err", title: "Không thể đổi trạng thái" });
    }
  };

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await adminFetchJson(`/api/v1/admin/face-effects/${deleting.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((x) => x.id !== deleting.id));
      kittyToast.success({ id: "fx-del", title: `Đã xóa "${deleting.name}"` });
      setDeleting(null);
    } catch (err) {
      kittyToast.error({
        id: "fx-del-err",
        title: "Không thể xóa hiệu ứng",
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
            Hiệu ứng khuôn mặt ({items.length})
          </h2>
          <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
            Bật/tắt, đổi thứ tự hoặc tạo preset biến hóa khuôn mặt mới bằng thanh kéo shader.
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
          Tạo hiệu ứng mới
        </KittyButton>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="kb-skeleton h-28 rounded-[var(--kb-radius-card)]" />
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)]">
                    <FaceEffectPreviewIllustration
                      slug={item.slug}
                      params={item.shaderParams}
                      className="size-10"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-ink-deep)]">
                      {item.category === "funny" ? "Hài hước" : "Dễ thương"} · #{item.sortOrder}
                    </span>
                    <h3 className="mt-1 truncate text-sm font-black text-[var(--kb-ink-deep)]">
                      {item.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                      Mặc định: {item.defaultIntensity}%
                    </p>
                  </div>
                </div>
                <KittySwitch
                  checked={item.isActive}
                  onCheckedChange={() => void handleToggleActive(item)}
                  ariaLabel={`Bật hoặc tắt ${item.name}`}
                />
              </div>

              <div className="flex items-center justify-end gap-1.5 border-t border-[var(--kb-ink-line)] pt-2.5">
                <KittyButton
                  size="sm"
                  variant="neutral"
                  leftIcon={<EditRecordIcon className="size-3.5" />}
                  onClick={() => {
                    setEditing(item);
                    setDialogOpen(true);
                  }}
                >
                  Chỉnh thông số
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
            </article>
          ))}
        </div>
      )}

      <FaceEffectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        onSaved={(saved, isNew) => {
          setItems((prev) =>
            isNew
              ? [...prev, saved].sort((a, b) => a.sortOrder - b.sortOrder)
              : prev
                  .map((x) => (x.id === saved.id ? saved : x))
                  .sort((a, b) => a.sortOrder - b.sortOrder),
          );
        }}
      />

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xóa hiệu ứng khuôn mặt?"
        description="Hiệu ứng sẽ bị xóa khỏi danh sách trên Studio."
        confirmLabel="Xóa hiệu ứng"
        loading={deleteBusy}
        onConfirm={() => void confirmDelete()}
      >
        <p className="text-sm font-bold text-[var(--kb-ink-deep)]">
          Xóa hiệu ứng &ldquo;{deleting?.name}&rdquo;?
        </p>
      </AdminDeleteDialog>
    </div>
  );
}
