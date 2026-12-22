"use client";

import { motion, useReducedMotion } from "motion/react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface PrintRevealStageProps {
  previewUrl: string | null;
  rendering: boolean;
  errorMessage?: string | null;
  revealed: boolean;
  onRetry?: () => void;
  onRevealComplete: () => void;
  onSkipReveal: () => void;
}

export function PrintRevealStage({
  previewUrl,
  rendering,
  errorMessage,
  revealed,
  onRetry,
  onRevealComplete,
  onSkipReveal,
}: PrintRevealStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const skipMotion = Boolean(prefersReducedMotion || revealed);

  return (
    <div className="relative overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
      {/* Virtual Photobooth Printer Slot Header */}
      <div className="mx-auto flex max-w-[260px] flex-col items-center">
        <div className="flex w-full items-center justify-between rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-ink-deep)] px-3 py-2 text-[var(--kb-surface-card)] shadow-[0_3px_0_rgba(35,25,22,0.3)]">
          <span className="text-[10px] font-black tracking-wider uppercase">
            KittyBooth Printer
          </span>
          <span className="flex items-center gap-1.5 text-[10px] font-bold">
            <span
              aria-hidden="true"
              className={
                errorMessage
                  ? "h-2 w-2 rounded-full bg-[var(--kb-danger)]"
                  : revealed
                    ? "h-2 w-2 rounded-full bg-[var(--kb-mint)]"
                    : "h-2 w-2 animate-pulse rounded-full bg-[var(--kb-butter)]"
              }
            />
            {errorMessage
              ? "Tạm lỗi"
              : rendering
                ? "Đang xử lý"
                : revealed
                  ? "Đã in xong"
                  : "Đang in..."}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="h-2.5 w-[88%] rounded-b-[var(--kb-radius-sm)] bg-[var(--kb-ink)] shadow-inner"
        />
      </div>

      {/* Sliding Print Strip Stage */}
      <div className="relative mx-auto -mt-1 flex min-h-[210px] max-h-[270px] w-full max-w-[240px] items-start justify-center overflow-hidden pt-1 pb-2">
        {rendering ? (
          <div className="kb-skeleton mt-3 h-48 w-32 rounded-[var(--kb-radius-control)]" />
        ) : errorMessage ? (
          <div className="flex flex-col items-center py-4 text-center">
            <KittyMascot expression="oops" size={68} />
            <p className="mt-2 text-xs font-bold text-[var(--kb-ink-soft)]">
              {errorMessage}
            </p>
            {onRetry && (
              <KittyButton
                variant="primary"
                size="sm"
                className="mt-3"
                leftIcon={<RetryActionIcon className="h-4 w-4" />}
                onClick={onRetry}
              >
                Thử in lại
              </KittyButton>
            )}
          </div>
        ) : previewUrl ? (
          <motion.div
            key={previewUrl}
            initial={
              skipMotion
                ? { y: 0, opacity: 1, rotate: 0 }
                : { y: "-88%", opacity: 0.96, rotate: -1.2 }
            }
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={
              skipMotion
                ? { duration: 0.01 }
                : {
                    y: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
                    rotate: { duration: 1.45, ease: [0.34, 1.56, 0.64, 1] },
                  }
            }
            onAnimationComplete={() => {
              if (!revealed) onRevealComplete();
            }}
            className="flex justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Dải ảnh KittyBooth vừa in xong"
              className="max-h-[246px] max-w-full rounded-[var(--kb-radius-sm)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] object-contain shadow-[0_14px_26px_-14px_rgba(35,25,22,0.45)]"
            />
          </motion.div>
        ) : (
          <p className="py-12 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
            Không thể dựng bản in ảnh lúc này.
          </p>
        )}
      </div>

      {!rendering && !errorMessage && previewUrl && !revealed && !prefersReducedMotion && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onSkipReveal}
            className="min-h-10 cursor-pointer rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--kb-ink-soft)] underline-offset-2 hover:text-[var(--kb-ink-deep)]"
          >
            Bỏ qua hiệu ứng in
          </button>
        </div>
      )}
    </div>
  );
}
