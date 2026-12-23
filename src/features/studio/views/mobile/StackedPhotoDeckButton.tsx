"use client";

import { cn } from "@/lib/utils";

interface StackedPhotoDeckButtonProps {
  previewUrl?: string | null;
  count: number;
  target: number;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * Tactile stacked photo card trigger (front rounded pastel frame + angled dark back card).
 * Shows the latest captured/uploaded photo or a bespoke pastel mountain-sun illustration when empty.
 */
export function StackedPhotoDeckButton({
  previewUrl,
  count,
  target,
  disabled = false,
  onClick,
  className,
}: StackedPhotoDeckButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={
        count > 0
          ? `Mở danh sách ảnh đã chụp (${count}/${target}) và tải ảnh`
          : "Mở bảng tải ảnh và xem dải ảnh"
      }
      className={cn(
        "group relative inline-flex h-[52px] w-[58px] shrink-0 cursor-pointer items-center justify-start transition-transform active:scale-94 disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
    >
      {/* Angled dark backing card peeking cleanly on the right */}
      <span
        aria-hidden="true"
        className="absolute top-1 left-2.5 h-[44px] w-[42px] rotate-[7deg] rounded-[13px] bg-[var(--kb-ink-deep)] shadow-xs transition-transform duration-200 group-hover:translate-x-0.5 group-hover:rotate-[10deg]"
      />

      {/* Front rounded cream-bordered photo card */}
      <span className="relative z-[1] flex h-[48px] w-[48px] items-center justify-center overflow-hidden rounded-[13px] border-[2.5px] border-[var(--kb-surface-card)] bg-[var(--kb-paper)] shadow-[0_3px_10px_-4px_rgba(47,38,35,0.35)] ring-1 ring-[var(--kb-ink-line-strong)]">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Ảnh mới nhất"
            className="size-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
            className="size-full"
          >
            <rect width="48" height="48" fill="var(--kb-paper)" />
            <circle cx="14" cy="14" r="5" fill="var(--kb-peach-soft)" />
            <circle
              cx="27"
              cy="14"
              r="5.5"
              fill="var(--kb-butter)"
              stroke="var(--kb-peach-deep)"
              strokeWidth="1.2"
            />
            <path
              d="M20 42L31 24C32.4 21.8 35.6 21.8 37 24L48 42H20Z"
              fill="var(--kb-sky)"
              opacity="0.82"
            />
            <path
              d="M0 42L12 20C13.6 17.2 17.6 17.2 19.2 20L33 42H0Z"
              fill="var(--kb-sky)"
            />
            <path
              d="M11 26L15 19.5"
              stroke="var(--kb-surface-card)"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.6"
            />
            <rect x="0" y="40" width="48" height="8" fill="var(--kb-peach-soft)" />
          </svg>
        )}
      </span>

      {/* Shot counter badge */}
      <span
        className={cn(
          "kb-tabular absolute -top-1 right-0 z-[2] rounded-[var(--kb-radius-pill)] border border-[var(--kb-surface-card)] px-1.5 py-0.5 text-[9.5px] leading-none font-black shadow-xs",
          count > 0
            ? "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
            : "bg-[var(--kb-butter)] text-[var(--kb-ink-deep)]",
        )}
      >
        {count > 0 ? `${count}/${target}` : "+"}
      </span>
    </button>
  );
}
