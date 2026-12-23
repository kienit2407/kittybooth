import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear HD Download Tray icon. */
export function DownloadHdIcon({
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
      <g className="ni-ears">
        <path
          d="M7.4 6.6L6.8 3.6C6.7 3 7.4 2.6 7.9 3L10.3 4.9Z"
          fill="var(--kb-mint)"
        />
        <path
          d="M16.6 6.6L17.2 3.6C17.3 3 16.6 2.6 16.1 3L13.7 4.9Z"
          fill="var(--kb-mint)"
        />
      </g>
      <rect x="6.6" y="4.8" width="10.8" height="9.4" rx="3.2" fill="var(--kb-mint)" />
      <path
        d="M12 7.5V12.2M12 12.2L9.7 10M12 12.2L14.3 10"
        stroke="var(--kb-surface-card)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="3.5" y="15.2" width="17" height="5.4" rx="2.7" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="9.6" cy="17.9" r="0.85" fill="var(--kb-ink-deep)" />
        <circle cx="14.4" cy="17.9" r="0.85" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M8.8 18.2C9.2 17.5 10 17.5 10.4 18.2M13.6 18.2C14 17.5 14.8 17.5 15.2 18.2"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
