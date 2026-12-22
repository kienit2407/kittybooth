import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Date Stamp Calendar icon. */
export function EditorDateTabIcon({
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
          d="M5.6 7.5L5.2 4.2C5.1 3.6 5.8 3.2 6.3 3.6L9.1 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.4 7.5L18.8 4.2C18.9 3.6 18.2 3.2 17.7 3.6L14.9 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3.8" y="5.8" width="16.4" height="15" rx="3.6" fill="var(--ni-soft)" />
      <path d="M3.8 9.4C3.8 7.4 5.4 5.8 7.4 5.8H16.6C18.6 5.8 20.2 7.4 20.2 9.4V10.8H3.8V9.4Z" fill="var(--ni-main)" />
      <rect x="7" y="13.2" width="3.8" height="3.8" rx="1.1" fill="var(--ni-main)" />
      <circle cx="15" cy="15.1" r="1.8" fill="var(--ni-cut)" />
      <g className="ni-eyes-open">
        <circle cx="9.6" cy="8.4" r="0.7" fill="var(--ni-cut)" />
        <circle cx="14.4" cy="8.4" r="0.7" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M8.9 8.7C9.2 8.1 10 8.1 10.3 8.7M13.7 8.7C14 8.1 14.8 8.1 15.1 8.7"
          stroke="var(--ni-cut)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
