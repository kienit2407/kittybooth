"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { GitBranchBadgeIcon } from "@/components/icons/GitBranchBadgeIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { summarizeCardHighlights } from "../core/update-logic";
import { useAppUpdaterStore } from "../hooks/useAppUpdater";

export function UpdateFloatingCard() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const status = useAppUpdaterStore((s) => s.status);
  const cardVisible = useAppUpdaterStore((s) => s.cardVisible);
  const currentBuild = useAppUpdaterStore((s) => s.currentBuild);
  const latestBuild = useAppUpdaterStore((s) => s.latestBuild);
  const changedCommits = useAppUpdaterStore((s) => s.changedCommits);
  const applying = useAppUpdaterStore((s) => s.applying);
  const openDialog = useAppUpdaterStore((s) => s.openDialog);
  const dismissCard = useAppUpdaterStore((s) => s.dismissCard);
  const applyUpdate = useAppUpdaterStore((s) => s.applyUpdate);

  const isAvailable = status === "available" && latestBuild !== null;
  const isJustUpdated = status === "just-updated";
  const show = cardVisible && (isAvailable || isJustUpdated);

  const isInStudio = pathname?.startsWith("/studio") ?? false;
  const displayBuild = isAvailable ? latestBuild : currentBuild;
  const { items, moreCount, source } = summarizeCardHighlights(
    displayBuild,
    isAvailable ? currentBuild.version : null,
    changedCommits,
    3,
  );

  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          role="status"
          aria-live="polite"
          aria-label="Thông báo cập nhật KittyBooth"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-4 z-[var(--z-toast)] w-[min(352px,calc(100vw-32px))] overflow-hidden rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[0_22px_44px_-18px_rgba(47,38,35,0.36),0_5px_0_var(--kb-ink-line)]"
        >
          {/* Two-Tone Nyan Header with Drifting Clouds & Peeking Mascot */}
          <div
            className="relative overflow-hidden border-b border-[var(--kb-ink-line)]/70 px-4 pt-3.5 pb-3"
            style={{
              background: isAvailable
                ? "linear-gradient(135deg, var(--kb-butter) 0%, var(--kb-butter-soft) 55%, var(--kb-peach-soft) 100%)"
                : "linear-gradient(135deg, var(--kb-sky-hero-low) 0%, var(--kb-mint-soft) 65%, var(--kb-butter-soft) 100%)",
            }}
          >
            <DriftingCloudLayer
              variant="banner"
              speed={24}
              opacityClassName="opacity-70"
              sparkles
            />

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="min-w-0 pr-10">
                <span className="inline-flex items-center gap-1 rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/90 px-2.5 py-0.5 text-[10.5px] font-black text-[var(--kb-strawberry-deep)] shadow-xs">
                  <GitBranchBadgeIcon className="size-3" />
                  {isAvailable
                    ? `${currentBuild.shortSha} → ${displayBuild.shortSha}`
                    : `v${displayBuild.version} · ${displayBuild.shortSha}`}
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg leading-tight font-extrabold text-[var(--kb-ink-deep)]">
                  {isAvailable
                    ? "Có bản cập nhật mới!"
                    : `Đã cập nhật v${displayBuild.version}`}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Ẩn thông báo cập nhật"
                onClick={dismissCard}
                className="relative z-20 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-colors hover:bg-[var(--kb-surface-card)] hover:text-[var(--kb-ink-deep)]"
              >
                <CloseModalIcon className="size-3.5" />
              </button>
            </div>

            <KittyMascot
              expression={isAvailable ? "idol" : "happy"}
              size={54}
              className="kb-cat-peek pointer-events-none absolute right-10 -bottom-2.5 z-10"
            />
          </div>

          {/* Compact ytm-rs Style Change Summary */}
          <div className="px-4 pt-3 pb-3.5">
            {items.length > 0 && (
              <ul className="space-y-1.5 text-xs leading-snug font-semibold text-[var(--kb-ink)]">
                {items.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--kb-strawberry)]"
                    />
                    <span className="line-clamp-1">{line}</span>
                  </li>
                ))}
                {moreCount > 0 && (
                  <li className="pl-3.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
                    {source === "changelog"
                      ? `+ ${moreCount} điểm mới khác`
                      : `+ ${moreCount} thay đổi Git khác`}
                  </li>
                )}
              </ul>
            )}

            {isAvailable && isInStudio && (
              <p className="mt-2.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-mint-deep)]/40 bg-[var(--kb-mint-soft)]/70 px-2.5 py-1.5 text-[11px] font-bold text-[var(--kb-ink-deep)]">
                Ảnh đang chụp đã được lưu nháp tự động trước khi tải lại.
              </p>
            )}

            <div className="mt-3 flex items-center gap-2">
              {isAvailable ? (
                <>
                  <KittyButton
                    variant="primary"
                    size="sm"
                    loading={applying}
                    className="flex-1 rounded-[var(--kb-radius-pill)] text-xs"
                    onClick={() => void applyUpdate()}
                  >
                    Cập nhật ngay
                  </KittyButton>
                  <KittyButton
                    variant="neutral"
                    size="sm"
                    className="rounded-[var(--kb-radius-pill)] text-xs"
                    onClick={openDialog}
                  >
                    Chi tiết Git
                  </KittyButton>
                </>
              ) : (
                <>
                  <KittyButton
                    variant="butter"
                    size="sm"
                    className="flex-1 rounded-[var(--kb-radius-pill)] text-xs"
                    onClick={openDialog}
                  >
                    Xem nhật ký Git
                  </KittyButton>
                  <KittyButton
                    variant="neutral"
                    size="sm"
                    className="rounded-[var(--kb-radius-pill)] text-xs"
                    onClick={dismissCard}
                  >
                    Đã hiểu
                  </KittyButton>
                </>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
