"use client";

import { AppUpdateIcon } from "@/components/icons/AppUpdateIcon";
import { cn } from "@/lib/utils";
import { useAppUpdaterStore } from "../hooks/useAppUpdater";

interface VersionFooterBadgeProps {
  className?: string;
  compact?: boolean;
  onClickOverride?: () => void;
}

/**
 * Handcrafted Nyan pastel sticker-pill placed in page footers & Studio settings,
 * showing current version + Git short SHA. Clicking opens the Changelog & Auto-Update Dialog.
 */
export function VersionFooterBadge({
  className,
  compact = false,
  onClickOverride,
}: VersionFooterBadgeProps) {
  const currentBuild = useAppUpdaterStore((s) => s.currentBuild);
  const status = useAppUpdaterStore((s) => s.status);
  const openDialog = useAppUpdaterStore((s) => s.openDialog);
  const hasUpdate = status === "available";

  return (
    <button
      type="button"
      onClick={() => {
        onClickOverride?.();
        openDialog();
      }}
      aria-label={
        hasUpdate
          ? "Có bản cập nhật mới, bấm để xem chi tiết Git"
          : `Phiên bản ${currentBuild.version} commit ${currentBuild.shortSha}, bấm để xem nhật ký Git`
      }
      style={{
        background: hasUpdate
          ? "linear-gradient(135deg, var(--kb-butter) 0%, var(--kb-peach-soft) 100%)"
          : "linear-gradient(135deg, var(--kb-butter-soft) 0%, var(--kb-surface-card) 62%, var(--kb-peach-soft) 100%)",
      }}
      className={cn(
        "kb-hover-icon-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border-[1.5px] border-[var(--kb-butter-deep)]/65 px-2.5 py-1 text-[11.5px] font-extrabold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]/50 transition-all hover:-translate-y-0.5 hover:border-[var(--kb-strawberry)]/70 active:translate-y-[1px]",
        hasUpdate &&
          "border-[var(--kb-strawberry)] shadow-[0_2px_0_var(--kb-strawberry-deep)]/55",
        className,
      )}
    >
      <AppUpdateIcon className="size-4 shrink-0" />
      <span className="kb-tabular font-[family-name:var(--font-display)] text-xs leading-none font-extrabold tracking-tight text-[var(--kb-ink-deep)]">
        v{currentBuild.version}
      </span>
      {!compact && (
        <span className="kb-tabular rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)]/80 bg-[var(--kb-surface-card)]/90 px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold text-[var(--kb-strawberry-deep)]">
          #{currentBuild.shortSha}
        </span>
      )}
      {hasUpdate ? (
        <span className="rounded-full bg-[var(--kb-strawberry)] px-1.5 py-0.5 text-[9.5px] leading-none font-black text-[var(--kb-strawberry-fg)]">
          Mới
        </span>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="kb-sparkle-twinkle size-2.5 shrink-0"
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
            fill="var(--kb-strawberry)"
          />
        </svg>
      )}
    </button>
  );
}
