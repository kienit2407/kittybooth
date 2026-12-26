"use client";

import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import type { SlotApprovalPreview } from "@/features/admin/core/slot-approval";

interface BulkSlotApprovalDialogProps {
  open: boolean;
  scopeLabel: string;
  preview: SlotApprovalPreview | null;
  error: string | null;
  previewing: boolean;
  submitting: boolean;
  onClose: () => void;
  onRetry: () => void;
  onConfirm: () => void;
}

export function BulkSlotApprovalDialog({ open, scopeLabel, preview, error, previewing, submitting, onClose, onRetry, onConfirm }: BulkSlotApprovalDialogProps) {
  const busy = previewing || submitting;
  return (
    <KittyDialog
      open={open}
      onOpenChange={(next) => { if (!next && !busy) onClose(); }}
      closeDisabled={busy}
      title="Duyệt và hiện tất cả khung?"
      description="Những khung đủ điều kiện sẽ được duyệt và hiện ngay trong kho công khai. Không sửa ảnh hoặc tọa độ slot."
      footer={<>
        <KittyButton variant="neutral" size="sm" disabled={busy} onClick={onClose}>Huỷ</KittyButton>
        {error ? (
          <KittyButton variant="butter" size="sm" disabled={busy} onClick={onRetry}>Kiểm tra lại</KittyButton>
        ) : (
          <KittyButton variant="butter" size="sm" loading={submitting} disabled={previewing || !preview?.eligible} onClick={onConfirm}>
            Duyệt {preview?.eligible ?? 0} khung
          </KittyButton>
        )}
      </>}
    >
      <div className="space-y-3 text-sm font-semibold text-[var(--kb-ink)]">
        <p><strong>Phạm vi:</strong> {scopeLabel}. Áp dụng trên tất cả các trang trong phạm vi này.</p>
        {previewing && <div role="status" className="kb-skeleton min-h-[72px] rounded-[var(--kb-radius-control)] p-3">Đang kiểm tra slot trên mọi trang…</div>}
        {error && <p role="alert" className="rounded-[var(--kb-radius-control)] bg-[var(--kb-danger-soft)] p-3 font-bold text-[var(--kb-danger)]">{error}</p>}
        {preview && !previewing && (
          <div className="space-y-2">
            <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-success)]/25 bg-[var(--kb-success-soft)] p-3">
              <p className="kb-tabular text-lg font-black text-[var(--kb-success-edge)]">{preview.eligible} / {preview.pending} khung đủ điều kiện</p>
              <p>Khung đã duyệt có thể ẩn hoặc hiện lại bất cứ lúc nào.</p>
            </div>
            {preview.skippedInvalid > 0 && <p className="rounded-[var(--kb-radius-control)] bg-[var(--kb-warning-soft)] p-2.5 text-[var(--kb-warning)]"><strong>{preview.skippedInvalid} khung</strong> thiếu slot hoặc slot không hợp lệ sẽ được giữ nguyên.</p>}
            {preview.skippedCommunity > 0 && <p className="rounded-[var(--kb-radius-control)] bg-[var(--kb-warning-soft)] p-2.5 text-[var(--kb-warning)]"><strong>{preview.skippedCommunity} khung đóng góp</strong> cần duyệt riêng sau khi kiểm tra slot, không đưa vào duyệt hàng loạt.</p>}
            {preview.eligible === 0 && <p>Không còn khung hợp lệ cần duyệt trong phạm vi này.</p>}
          </div>
        )}
      </div>
    </KittyDialog>
  );
}
