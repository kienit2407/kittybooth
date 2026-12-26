"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApproveFrameIcon } from "@/components/icons/ApproveFrameIcon";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import { AdminApiError, adminFetchJson } from "../core/api-client";
import type { AdminCategoryItem } from "../core/types";

interface FrameSubmissionItem {
  id: number;
  title: string;
  layoutPreset: string;
  categorySuggestion: string;
  creatorName: string;
  note: string;
  imageUrl: string;
  canvasWidth: number;
  canvasHeight: number;
  status: "pending" | "approved" | "rejected";
  approvedFrameId: number | null;
  createdAt: string;
}

const STATUS_BADGE: Record<FrameSubmissionItem["status"], string> = {
  pending: "bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]",
  approved: "bg-[var(--kb-success-soft)] text-[var(--kb-success)]",
  rejected: "bg-[var(--kb-danger-soft)] text-[var(--kb-danger)]",
};

const STATUS_LABEL: Record<FrameSubmissionItem["status"], string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
};

export function SubmissionsPanel({
  categories,
}: {
  categories: readonly AdminCategoryItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<FrameSubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(
    () => categories[0]?.id,
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetchJson<{ data: FrameSubmissionItem[] }>(
        "/api/v1/admin/submissions",
      );
      setItems(res.data);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải danh sách khung đóng góp.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAction = async (
    item: FrameSubmissionItem,
    action: "approve" | "reject",
  ) => {
    setBusyId(item.id);
    try {
      const res = await adminFetchJson<{
        data: FrameSubmissionItem;
        approvedFrameId?: number | null;
      }>(`/api/v1/admin/submissions/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          action,
          categoryId: selectedCategoryId ?? categories[0]?.id,
        }),
      });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? res.data : row)),
      );
      if (action === "approve" && res.approvedFrameId) {
        kittyToast.success({
          id: `sub-approve-${item.id}`,
          title: `Đã duyệt "${item.title}"`,
          description: "Khung đang chờ duyệt và được ẩn. Lưu ô ảnh rồi duyệt riêng ở danh sách khung.",
        });
        router.push(`/admin/frames/${res.approvedFrameId}`);
      } else {
        kittyToast.info({
          id: `sub-reject-${item.id}`,
          title: `Đã từ chối "${item.title}"`,
        });
      }
    } catch (err) {
      kittyToast.error({
        id: `sub-err-${item.id}`,
        title: "Thao tác thất bại",
        description: err instanceof Error ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: FrameSubmissionItem) => {
    setBusyId(item.id);
    try {
      await adminFetchJson(`/api/v1/admin/submissions/${item.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      kittyToast.success({
        id: `sub-del-${item.id}`,
        title: `Đã xóa "${item.title}"`,
      });
    } catch (err) {
      kittyToast.error({
        id: `sub-del-err-${item.id}`,
        title: "Không thể xóa",
        description: err instanceof Error ? err.message : "Vui lòng thử lại.",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="kb-skeleton h-64 rounded-[var(--kb-radius-card)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center rounded-[var(--kb-radius-card)] border border-[var(--kb-danger-line)] bg-[var(--kb-danger-soft)]/50 p-6 text-center">
        <KittyMascot expression="oops" size={64} animate={false} />
        <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">{error}</p>
        <KittyButton
          variant="primary"
          size="sm"
          className="mt-3"
          leftIcon={<RetryActionIcon className="size-4" />}
          onClick={() => void load()}
        >
          Thử tải lại
        </KittyButton>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4">
        <div>
          <h2 className="text-base font-black text-[var(--kb-ink-deep)]">
            Khung người dùng đóng góp ({items.length})
          </h2>
          <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">
            Duyệt đóng góp để tạo bản nháp, lưu ô ảnh rồi duyệt riêng để hiện trong kho.
          </p>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-[var(--kb-ink-soft)]">
              Duyệt vào nhóm:
            </span>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={(selectedCategoryId ?? categories[0]?.id) === cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 py-1 text-xs font-extrabold transition-colors",
                  (selectedCategoryId ?? categories[0]?.id) === cat.id
                    ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-card)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] p-10 text-center">
          <KittyMascot expression="peek" size={76} />
          <p className="mt-3 text-sm font-black text-[var(--kb-ink-deep)]">
            Chưa có khung đóng góp nào
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)]">
            Khi người dùng gửi khung thiết kế PNG, khung sẽ hiện tại đây để bạn duyệt.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-black text-[var(--kb-ink-deep)]">
                      {item.title}
                    </h3>
                    <p className="kb-tabular text-[11px] font-bold text-[var(--kb-ink-soft)]">
                      {item.layoutPreset.replace("x", "×")} · {item.canvasWidth}×{item.canvasHeight}px
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-[var(--kb-radius-pill)] px-2.5 py-0.5 text-[10.5px] font-black",
                      STATUS_BADGE[item.status],
                    )}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </div>

                <div className="kb-checkerboard flex h-44 w-full lg:h-56 items-center justify-center overflow-hidden rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <div className="space-y-0.5 text-xs font-semibold text-[var(--kb-ink-soft)]">
                  {item.creatorName && <p>Tác giả: {item.creatorName}</p>}
                  {item.categorySuggestion && (
                    <p>Nhóm đề xuất: {item.categorySuggestion}</p>
                  )}
                  {item.note && <p>Ghi chú: {item.note}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--kb-ink-line)] pt-3">
                {item.status === "pending" && (
                  <>
                    <KittyButton
                      variant="primary"
                      size="sm"
                      loading={busyId === item.id}
                      leftIcon={<ApproveFrameIcon className="size-4" />}
                      onClick={() => void handleAction(item, "approve")}
                    >
                      Duyệt & Vẽ ô
                    </KittyButton>
                    <KittyButton
                      variant="neutral"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleAction(item, "reject")}
                    >
                      Từ chối
                    </KittyButton>
                  </>
                )}
                {item.approvedFrameId && (
                  <Link
                    href={`/admin/frames/${item.approvedFrameId}`}
                    className="inline-flex min-h-9 items-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)]"
                  >
                    Mở Slot Editor
                  </Link>
                )}
                <button
                  type="button"
                  aria-label={`Xóa khung đóng góp ${item.title}`}
                  disabled={busyId === item.id}
                  onClick={() => void handleDelete(item)}
                  className="ml-auto flex size-9 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-danger-line)] bg-[var(--kb-danger-soft)] text-[var(--kb-danger)] transition-colors hover:bg-[var(--kb-danger)] hover:text-[var(--kb-strawberry-fg)] disabled:opacity-50"
                >
                  <DeleteRecordIcon className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
