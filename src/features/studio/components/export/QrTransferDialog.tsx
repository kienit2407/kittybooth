"use client";

import { CopyLinkIcon } from "@/components/icons/CopyLinkIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { QrTransferState } from "../../hooks/useExportFlow";

interface QrTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  qrState: QrTransferState;
  onRetry: () => void;
  onCopyLink: () => void;
}

export function QrTransferDialog({
  open,
  onOpenChange,
  qrState,
  onRetry,
  onCopyLink,
}: QrTransferDialogProps) {
  return (
    <KittyDialog
      open={open}
      onOpenChange={onOpenChange}
      nested
      title="Tải ảnh bằng mã QR (24h)"
      description="Mở camera điện thoại quét mã để tải ngay dải ảnh HD không giảm chất lượng."
    >
      {qrState.kind === "uploading" || qrState.kind === "idle" ? (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="kb-skeleton h-52 w-52 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)]" />
          <p className="mt-3 text-sm font-extrabold text-[var(--kb-ink-deep)]">
            Đang tạo mã QR tải ảnh...
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)]">
            Ảnh tạm sẽ tự động xóa sạch khỏi máy chủ sau 24 giờ.
          </p>
        </div>
      ) : qrState.kind === "error" ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/60 p-4 text-center">
          <KittyMascot expression="oops" size={76} />
          <p className="mt-2 text-sm font-extrabold text-[var(--kb-ink-deep)]">
            Chưa tạo được mã QR
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)]">
            {qrState.message}
          </p>
          <KittyButton
            variant="primary"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={onRetry}
          >
            Thử tạo lại mã QR
          </KittyButton>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 shadow-[var(--kb-shadow-btn-neutral)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrState.data.qrSvgDataUrl}
              alt="Mã QR tải ảnh KittyBooth"
              className="h-52 w-52 rounded-[var(--kb-radius-sm)] object-contain"
            />
          </div>

          <span className="kb-tabular mt-3 inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-3 py-1 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Hiệu lực trong {qrState.data.expiresInHours} giờ • Tự xóa sau 24h
          </span>

          <p className="mt-2 w-full truncate rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2 text-xs font-bold text-[var(--kb-ink-soft)]">
            {qrState.data.url}
          </p>

          <div className="mt-3 grid w-full grid-cols-2 gap-2">
            <KittyButton
              variant="butter"
              size="sm"
              leftIcon={<CopyLinkIcon className="h-4 w-4" />}
              onClick={onCopyLink}
            >
              Sao chép link
            </KittyButton>
            <a
              href={qrState.data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
            >
              Mở ảnh trực tiếp
            </a>
          </div>
        </div>
      )}
    </KittyDialog>
  );
}
