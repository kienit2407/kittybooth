"use client";

import { useEffect, useRef, useState } from "react";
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
  onCopyLink: () => Promise<boolean> | void;
}

export function QrTransferDialog({
  open,
  onOpenChange,
  qrState,
  onRetry,
  onCopyLink,
}: QrTransferDialogProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const result = await onCopyLink();
    if (result === false) return;
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <KittyDialog
      open={open}
      onOpenChange={onOpenChange}
      nested
      title="Quét mã QR để tải ảnh"
      description="Dùng máy ảnh điện thoại để mở liên kết tải ảnh."
    >
      {qrState.kind === "uploading" || qrState.kind === "idle" ? (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="kb-skeleton h-52 w-52 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)]" />
          <p className="mt-3 text-sm font-extrabold text-[var(--kb-ink-deep)]">
            Đang tạo mã QR tải ảnh...
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)]">
            Liên kết tải ảnh có hiệu lực trong 24 giờ.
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
            Hiệu lực trong {qrState.data.expiresInHours} giờ
          </span>

          <button
            type="button"
            title="Chạm để sao chép"
            aria-label="Chạm vào liên kết để sao chép"
            onClick={() => void handleCopy()}
            className="mt-2 w-full cursor-pointer truncate rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2 text-xs font-bold text-[var(--kb-ink-soft)] transition-colors hover:border-[var(--kb-ink-line-strong)] hover:bg-[var(--kb-butter-soft)] active:scale-[0.99]"
          >
            {qrState.data.url}
          </button>
          <p className="mt-1 text-[11px] font-semibold text-[var(--kb-ink-muted)]">
            Chạm vào liên kết để sao chép
          </p>

          <div className="mt-3 grid w-full grid-cols-2 gap-2">
            <KittyButton
              variant="butter"
              size="sm"
              data-copied={copied || undefined}
              className={copied ? "!bg-[var(--kb-mint-soft)] !text-[var(--kb-mint-deep)]" : undefined}
              leftIcon={copied ? undefined : <CopyLinkIcon className="h-4 w-4" />}
              onClick={() => void handleCopy()}
            >
              <span aria-live="polite">{copied ? "Đã sao chép ✓" : "Sao chép"}</span>
            </KittyButton>
            <a
              href={qrState.data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
            >
              Mở ảnh
            </a>
          </div>
        </div>
      )}
    </KittyDialog>
  );
}
