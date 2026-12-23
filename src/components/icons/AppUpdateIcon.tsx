import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Tier 1 — Duotone cat-ear sparkle update icon.
 * Dedicated function: App auto-update badge, check-for-updates, and changelog trigger.
 */
export function AppUpdateIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon", className)}
      {...props}
    >
      <g className="ni-ears">
        <path
          d="M5.2 9.4 4.4 4.7a.95.95 0 0 1 1.56-.86l3.56 2.84"
          fill="var(--ni-main, var(--kb-strawberry))"
        />
        <path
          d="M18.8 9.4 19.6 4.7a.95.95 0 0 0-1.56-.86l-3.56 2.84"
          fill="var(--ni-main, var(--kb-strawberry))"
        />
      </g>
      <rect
        x="3.5"
        y="6.8"
        width="17"
        height="13.7"
        rx="6.8"
        fill="var(--ni-main, var(--kb-strawberry))"
      />
      {/* Upward update sparkle arrow cutout */}
      <path
        d="M12 10.2v6.6M9.3 12.9 12 10.2l2.7 2.7"
        stroke="var(--ni-cut, var(--kb-surface-card))"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tiny 4-point update sparkle at top-right */}
      <path
        d="M19.8 2.2 20.6 4.4 22.8 5.2 20.6 6 19.8 8.2 19 6 16.8 5.2 19 4.4Z"
        fill="var(--kb-butter)"
      />
    </svg>
  );
}
