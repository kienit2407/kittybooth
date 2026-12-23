"use client";

import { cn } from "@/lib/utils";
import { KittyMascot, type MascotExpression } from "./KittyMascot";

export type KittyLoaderVariant = "pill" | "card";

interface KittyLoaderProps {
  label: string;
  description?: string;
  expression?: MascotExpression;
  /** `pill` = compact floating cat loader; `card` = larger showcase cat loader (both frameless, zero container box). */
  variant?: KittyLoaderVariant;
  className?: string;
}

function FourPointStar({
  className,
  fill,
  delayMs = 0,
}: {
  className?: string;
  fill: string;
  delayMs?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={{
        animation: `kb-loader-sparkle 1.4s ease-in-out infinite ${delayMs}ms`,
      }}
      className={cn("shrink-0 drop-shadow-[0_1px_4px_rgba(255,254,250,0.9)]", className)}
    >
      <path
        d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
        fill={fill}
      />
    </svg>
  );
}

function BouncingDots() {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      <span
        className="size-1.5 rounded-full bg-[var(--kb-strawberry)] shadow-[0_0_4px_rgba(255,254,250,0.95)]"
        style={{ animation: "kb-loader-dot 1.1s ease-in-out infinite 0ms" }}
      />
      <span
        className="size-1.5 rounded-full bg-[var(--kb-butter-deep)] shadow-[0_0_4px_rgba(255,254,250,0.95)]"
        style={{ animation: "kb-loader-dot 1.1s ease-in-out infinite 160ms" }}
      />
      <span
        className="size-1.5 rounded-full bg-[var(--kb-mint-deep)] shadow-[0_0_4px_rgba(255,254,250,0.95)]"
        style={{ animation: "kb-loader-dot 1.1s ease-in-out infinite 320ms" }}
      />
    </span>
  );
}

/**
 * Frameless Nyan-vibe cartoon cat loader used across the entire app.
 * Zero box/pill/card chrome — just the hopping mochi cat mascot, sparkling
 * pastel 4-point stars, soft ground shadow, and single-line display caption.
 */
export function KittyLoader({
  label,
  description,
  expression = "happy",
  variant = "pill",
  className,
}: KittyLoaderProps) {
  const isCompact = variant === "pill";
  const mascotSize = isCompact ? 64 : 88;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center text-center select-none",
        isCompact ? "py-1" : "px-4 py-4",
        className,
      )}
    >
      <div className="relative flex flex-col items-center">
        <FourPointStar
          fill="var(--kb-butter)"
          delayMs={0}
          className={cn(
            "absolute -top-1",
            isCompact ? "-left-3 size-3.5" : "-left-4 size-4",
          )}
        />
        <FourPointStar
          fill="var(--kb-strawberry)"
          delayMs={420}
          className={cn(
            "absolute top-2",
            isCompact ? "-right-3 size-3" : "-right-4 size-3.5",
          )}
        />
        <div
          className="drop-shadow-[0_6px_14px_rgba(47,38,35,0.16)]"
          style={{ animation: "kb-loader-hop 1.15s ease-in-out infinite" }}
        >
          <KittyMascot
            expression={expression}
            size={mascotSize}
            animate={false}
            label={label}
          />
        </div>
        <span
          aria-hidden="true"
          className={cn(
            "-mt-1 rounded-full bg-[var(--kb-ink-deep)]",
            isCompact ? "h-1.5 w-10" : "h-2 w-14",
          )}
          style={{ animation: "kb-loader-shadow 1.15s ease-in-out infinite" }}
        />
      </div>

      <div
        className={cn(
          "inline-flex items-center gap-1.5 whitespace-nowrap",
          isCompact ? "mt-2" : "mt-3 gap-2",
        )}
      >
        <span
          className={cn(
            "font-[family-name:var(--font-display)] font-extrabold text-[var(--kb-ink-deep)]",
            isCompact ? "text-sm" : "text-base sm:text-lg",
          )}
          style={{
            textShadow:
              "0 0 10px rgba(255,254,250,0.98), 0 1px 2px rgba(255,254,250,0.95)",
          }}
        >
          {label}
        </span>
        <BouncingDots />
      </div>

      {description && (
        <p
          className="mt-1 max-w-[260px] text-xs font-semibold text-[var(--kb-ink-soft)]"
          style={{
            textShadow: "0 0 8px rgba(255,254,250,0.95)",
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
}
