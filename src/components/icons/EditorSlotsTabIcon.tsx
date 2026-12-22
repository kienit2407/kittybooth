import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Photo Slots Grid icon. */
export function EditorSlotsTabIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-6 w-6", className)}
      {...props}
    >
      <g className="ni-ears">
        <path
          d="M4.8 7.5L4.4 4.4C4.3 3.8 5 3.4 5.5 3.8L8 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M11 7.5L11.4 4.4C11.5 3.8 10.8 3.4 10.3 3.8L7.8 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3.5" y="5.5" width="8" height="8" rx="2.4" fill="var(--ni-main)" />
      <rect x="12.8" y="5.5" width="7.7" height="8" rx="2.4" fill="var(--ni-soft)" />
      <rect x="3.5" y="14.8" width="8" height="6.2" rx="2.2" fill="var(--ni-soft)" />
      <rect x="12.8" y="14.8" width="7.7" height="6.2" rx="2.2" fill="var(--ni-main)" />
      <circle cx="16.6" cy="17.9" r="1.4" fill="var(--ni-cut)" />
      <g className="ni-eyes-open">
        <circle cx="6.2" cy="9.5" r="0.8" fill="var(--ni-cut)" />
        <circle cx="8.8" cy="9.5" r="0.8" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M5.5 9.8C5.9 9.1 6.6 9.1 7 9.8M8 9.8C8.4 9.1 9.1 9.1 9.5 9.8"
          stroke="var(--ni-cut)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
