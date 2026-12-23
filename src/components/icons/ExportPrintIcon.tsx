import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Bespoke KittyBooth cat-ear instant photo printer icon dispensing a tiny heart photo strip.
 */
export function ExportPrintIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-5 w-5 shrink-0", className)}
      {...props}
    >
      {/* Mini cat ears on top of printer */}
      <g className="ni-ears" style={{ transformOrigin: "12px 6px" }}>
        <path
          d="M6.4 7.5L5.8 3.8C5.7 3 6.6 2.5 7.2 3L10 5.4Z"
          fill="currentColor"
        />
        <path
          d="M17.6 7.5L18.2 3.8C18.3 3 17.4 2.5 16.8 3L14 5.4Z"
          fill="currentColor"
        />
      </g>
      {/* Plump rounded printer body */}
      <rect x="3" y="6.2" width="18" height="9.8" rx="3.4" fill="currentColor" />
      {/* Status indicator dot */}
      <circle cx="17.2" cy="9.4" r="1.2" fill="var(--kb-butter)" />
      {/* Photo strip emerging from bottom slot */}
      <rect
        x="7"
        y="13"
        width="10"
        height="8.2"
        rx="2"
        fill="var(--kb-surface-card)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {/* Tiny sparkle/heart on emerging photo */}
      <path
        d="M12 15.2L12.7 16.6L14.2 17.1L12.7 17.7L12 19.1L11.3 17.7L9.8 17.1L11.3 16.6Z"
        fill="var(--kb-strawberry)"
      />
    </svg>
  );
}
