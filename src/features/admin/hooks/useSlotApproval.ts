"use client";

import { useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import type { SlotApprovalFilter, SlotApprovalPreview, SlotApprovalResult } from "@/features/admin/core/slot-approval";
import type { AdminFrameItem } from "@/features/admin/core/types";

interface BulkApprovalState {
  filters: SlotApprovalFilter;
  scopeLabel: string;
  preview: SlotApprovalPreview | null;
  error: string | null;
}

const approvalEndpoint = "/api/v1/admin/frames/approve";
const messageFor = (err: unknown) => err instanceof AdminApiError ? err.message : "Không thể duyệt khung. Vui lòng thử lại.";
const skippedMessage = (result: SlotApprovalResult) => {
  const parts = [];
  if (result.skippedInvalid) parts.push(`${result.skippedInvalid} khung thiếu slot hoặc slot không hợp lệ`);
  if (result.skippedCommunity) parts.push(`${result.skippedCommunity} khung đóng góp cần duyệt riêng`);
  if (result.changedDuring) parts.push(`${result.changedDuring} khung vừa thay đổi`);
  return parts.length ? `Bỏ qua: ${parts.join(", ")}.` : undefined;
};

export function useSlotApproval(onApproved: () => Promise<void>) {
  const [bulk, setBulk] = useState<BulkApprovalState | null>(null);
  const [busy, setBusy] = useState<"preview" | "bulk" | number | null>(null);
  const locked = useRef(false);
  function begin(value: NonNullable<typeof busy>) {
    if (locked.current) return false;
    locked.current = true;
    setBusy(value);
    return true;
  }
  function end() { locked.current = false; setBusy(null); }

  async function report(result: SlotApprovalResult) {
    const description = skippedMessage(result);
    if (result.approved > 0) {
      kittyToast.success({ id: "slot-approval", title: `Đã duyệt & hiện ${result.approved} khung`, description });
    } else {
      kittyToast.info({ id: "slot-approval", title: "Không có khung nào mới được duyệt", description: description ?? "Các khung phù hợp đã được duyệt trước đó." });
    }
    await onApproved();
  }

  async function approveOne(frame: AdminFrameItem) {
    if (!begin(frame.id)) return;
    try {
      const result = await adminFetchJson<SlotApprovalResult>(approvalEndpoint, {
        method: "POST", body: JSON.stringify({ action: "approve", scope: { kind: "row", id: frame.id } }),
      });
      await report(result);
    } catch (err) {
      kittyToast.error({ id: "slot-approval-error", title: "Không thể duyệt khung", description: messageFor(err) });
    } finally { end(); }
  }

  async function toggleVisibility(frame: AdminFrameItem, isPublished: boolean) {
    if (!frame.isVerified || !begin(frame.id)) return;
    try {
      const res = await adminFetchJson<{ data: { isPublished: boolean } }>(`/api/v1/admin/frames/${frame.id}/visibility`, {
        method: "PATCH", body: JSON.stringify({ isPublished }),
      });
      kittyToast.success({ id: `frame-visibility-${frame.id}`, title: res.data.isPublished ? "Đã hiện khung ảnh" : "Đã ẩn khung ảnh", description: frame.name });
      await onApproved();
    } catch (err) {
      kittyToast.error({ id: "frame-visibility-error", title: "Không thể đổi hiển thị", description: messageFor(err) });
    } finally { end(); }
  }

  async function openBulk(filters: SlotApprovalFilter, scopeLabel: string) {
    if (!begin("preview")) return;
    setBulk({ filters, scopeLabel, preview: null, error: null });
    try {
      const preview = await adminFetchJson<SlotApprovalPreview>(approvalEndpoint, {
        method: "POST", body: JSON.stringify({ action: "preview", scope: { kind: "filter", filters } }),
      });
      setBulk({ filters, scopeLabel, preview, error: null });
    } catch (err) {
      setBulk({ filters, scopeLabel, preview: null, error: messageFor(err) });
    } finally { end(); }
  }

  async function approveBulk() {
    if (!bulk?.preview?.eligible || !begin("bulk")) return;
    try {
      const result = await adminFetchJson<SlotApprovalResult>(approvalEndpoint, {
        method: "POST", body: JSON.stringify({ action: "approve", scope: { kind: "filter", filters: bulk.filters }, snapshot: bulk.preview.snapshot }),
      });
      setBulk(null);
      await report(result);
    } catch (err) {
      // A stale snapshot must be previewed again; other failures also avoid
      // blindly retried writes when the server outcome may be uncertain.
      setBulk({ ...bulk, preview: null, error: messageFor(err) });
    } finally { end(); }
  }

  return {
    bulk, busy, approveOne, toggleVisibility, openBulk, approveBulk,
    closeBulk: () => { if (!locked.current) setBulk(null); },
    retryPreview: () => { if (bulk) void openBulk(bulk.filters, bulk.scopeLabel); },
  };
}
