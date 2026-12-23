import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear QR Transfer icon. */
export function QrTransferIcon({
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
          d="M5.6 7L5.1 3.8C5 3.2 5.7 2.8 6.2 3.2L8.9 5.3Z"
          fill="var(--kb-strawberry)"
        />
        <path
          d="M18.4 7L18.9 3.8C19 3.2 18.3 2.8 17.8 3.2L15.1 5.3Z"
          fill="var(--kb-strawberry)"
        />
      </g>
      <rect x="4" y="5.2" width="16" height="15.2" rx="3.8" fill="var(--kb-strawberry)" />
      <rect x="6.5" y="7.8" width="4.4" height="4.4" rx="1.1" fill="var(--kb-surface-card)" />
      <rect x="13.1" y="7.8" width="4.4" height="4.4" rx="1.1" fill="var(--kb-surface-card)" />
      <rect x="6.5" y="13.8" width="4.4" height="4.4" rx="1.1" fill="var(--kb-butter)" />
      <rect x="13.1" y="13.8" width="2" height="2" rx="0.6" fill="var(--kb-surface-card)" />
      <rect x="15.6" y="16.2" width="2" height="2" rx="0.6" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="8.7" cy="10" r="0.85" fill="var(--kb-ink-deep)" />
        <circle cx="15.3" cy="10" r="0.85" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M7.9 10.3C8.3 9.6 9.1 9.6 9.5 10.3M14.5 10.3C14.9 9.6 15.7 9.6 16.1 10.3"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
