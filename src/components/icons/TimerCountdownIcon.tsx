import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Countdown Timer icon. */
export function TimerCountdownIcon({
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
          d="M6.6 8.2L5.5 4.4C5.3 3.7 6.1 3.2 6.7 3.6L9.8 5.9Z"
          fill="var(--kb-lavender)"
        />
        <path
          d="M17.4 8.2L18.5 4.4C18.7 3.7 17.9 3.2 17.3 3.6L14.2 5.9Z"
          fill="var(--kb-lavender)"
        />
      </g>
      <rect x="9.6" y="2.8" width="4.8" height="2" rx="1" fill="var(--kb-butter-deep)" />
      <circle cx="12" cy="13.2" r="7.8" fill="var(--kb-lavender)" />
      <circle cx="12" cy="13.2" r="5.5" fill="var(--kb-surface-card)" />
      <path
        d="M12 9.8V13.3L14.6 14.8"
        stroke="var(--kb-strawberry)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13.3" r="1.15" fill="var(--kb-ink-deep)" />
      <g className="ni-eyes-open">
        <circle cx="9.6" cy="11.2" r="0.65" fill="var(--kb-lavender-deep)" />
        <circle cx="14.4" cy="11.2" r="0.65" fill="var(--kb-lavender-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9 11.4C9.3 10.8 9.9 10.8 10.2 11.4M13.8 11.4C14.1 10.8 14.7 10.8 15 11.4"
          stroke="var(--kb-lavender-deep)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
