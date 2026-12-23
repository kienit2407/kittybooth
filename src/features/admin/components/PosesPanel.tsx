"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type {
  AdminPoseItem,
  AdminPosesResponse,
} from "@/features/admin/core/types";
import {
  POSE_FILTER_OPTIONS,
  type PoseCategory,
  type PoseFilterCategory,
} from "@/features/studio/core/pose-catalog";
import { cn } from "@/lib/utils";
import { AdminDeleteDialog } from "./AdminDeleteDialog";
import { PoseCard } from "./PoseCard";
import { PoseUploadBox } from "./PoseUploadBox";

interface PosesPanelProps {
  onCountChange?: (count: number) => void;
}

export function PosesPanel({ onCountChange }: PosesPanelProps) {
  const [poses, setPoses] = useState<AdminPoseItem[]>([]);
  const [filter, setFilter] = useState<PoseFilterCategory>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<AdminPoseItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadPoses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetchJson<AdminPosesResponse>("/api/admin/poses");
      setPoses(res.data);
      onCountChange?.(res.data.length);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách ảnh pose.",
      );
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void loadPoses();
  }, [loadPoses]);

  const filteredPoses = useMemo(
    () => (filter === "all" ? poses : poses.filter((p) => p.category === filter)),
    [poses, filter],
  );

  const handlePatch = async (
    pose: AdminPoseItem,
    patch: Partial<Pick<AdminPoseItem, "category" | "isActive">>,
    successTitle: string,
  ) => {
    if (busyId === pose.id) return;
    setBusyId(pose.id);
    try {
      const res = await adminFetchJson<{ data: AdminPoseItem }>(
        `/api/admin/poses/${pose.id}`,
        { method: "PATCH", body: JSON.stringify(patch) },
      );
      setPoses((prev) => prev.map((item) => (item.id === pose.id ? res.data : item)));
      kittyToast.success({ id: `pose-patch-${pose.id}`, title: successTitle });
    } catch (err) {
      kittyToast.error({
        id: `pose-patch-err-${pose.id}`,
        title: "Không thể cập nhật pose",
        description: err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting || deleteLoading) return;
    setDeleteLoading(true);
    try {
      await adminFetchJson(`/api/admin/poses/${deleting.id}`, { method: "DELETE" });
      setPoses((prev) => {
        const next = prev.filter((item) => item.id !== deleting.id);
        onCountChange?.(next.length);
        return next;
      });
      kittyToast.success({
        id: `pose-del-${deleting.id}`,
        title: "Đã xóa ảnh pose",
        description: deleting.title,
      });
      setDeleting(null);
    } catch (err) {
      kittyToast.error({
        id: "pose-del-err",
        title: "Không thể xóa ảnh pose",
        description: err instanceof AdminApiError ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PoseUploadBox
        onUploaded={(created) => {
          setPoses((prev) => {
            const next = [...created, ...prev];
            onCountChange?.(next.length);
            return next;
          });
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Lọc ảnh pose theo nhóm"
          className="flex flex-wrap gap-1.5"
        >
          {POSE_FILTER_OPTIONS.map((opt) => {
            const count =
              opt.id === "all"
                ? poses.length
                : poses.filter((p) => p.category === opt.id).length;
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border px-3.5 text-xs font-extrabold transition-colors",
                  active
                    ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
                )}
              >
                <span>{opt.label}</span>
                <span className="kb-tabular rounded-full bg-black/10 px-1.5 py-0.5 text-[10px]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="kb-skeleton aspect-[3/4] rounded-[var(--kb-radius-card)]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-danger-line)] bg-[var(--kb-surface-card)] p-6 text-center">
          <p className="text-sm font-extrabold text-[var(--kb-danger-edge)]">{error}</p>
          <KittyButton
            variant="neutral"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={() => void loadPoses()}
          >
            Thử tải lại
          </KittyButton>
        </div>
      ) : filteredPoses.length === 0 ? (
        <div className="rounded-[var(--kb-radius-card)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-6 py-10 text-center">
          <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">
            Chưa có ảnh pose nào trong nhóm này
          </p>
          <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
            Tải ảnh mẫu từ khung phía trên để khách xem trực tiếp trong buồng chụp.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredPoses.map((pose) => (
            <PoseCard
              key={pose.id}
              pose={pose}
              busy={busyId === pose.id}
              onToggleActive={(item) =>
                void handlePatch(
                  item,
                  { isActive: !item.isActive },
                  item.isActive ? "Đã ẩn ảnh pose" : "Đã bật hiển thị ảnh pose",
                )
              }
              onChangeCategory={(item, nextCategory: PoseCategory) =>
                void handlePatch(item, { category: nextCategory }, "Đã đổi nhóm pose")
              }
              onRequestDelete={setDeleting}
            />
          ))}
        </section>
      )}

      <AdminDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Xóa ảnh mẫu Pose?"
        description="Ảnh sẽ bị xóa khỏi cơ sở dữ liệu và Cloudflare R2."
        confirmLabel="Xóa ảnh pose"
        loading={deleteLoading}
        onConfirm={() => void confirmDelete()}
      >
        <p className="text-sm font-bold text-[var(--kb-ink-deep)]">
          Bạn chắc chắn muốn xóa dáng &ldquo;{deleting?.title}&rdquo;?
        </p>
      </AdminDeleteDialog>
    </div>
  );
}
