import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Photo Strip Frame icon. */
export function EditorFrameTabIcon({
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
          d="M6.2 6.8L5.7 3.5C5.6 2.9 6.3 2.5 6.8 2.9L9.4 5Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.8 6.8L18.3 3.5C18.4 2.9 17.7 2.5 17.2 2.9L14.6 5Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="5" y="4.8" width="14" height="16.8" rx="3.4" fill="var(--ni-main)" />
      <rect x="7.5" y="7.4" width="9" height="4.8" rx="1.4" fill="var(--ni-cut)" />
      <rect x="7.5" y="13.4" width="9" height="4.8" rx="1.4" fill="var(--ni-soft)" />
      <g className="ni-eyes-open">
        <circle cx="10.4" cy="9.8" r="0.8" fill="var(--ni-eye)" />
        <circle cx="13.6" cy="9.8" r="0.8" fill="var(--ni-eye)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.6 10.1C10 9.4 10.8 9.4 11.2 10.1M12.8 10.1C13.2 9.4 14 9.4 14.4 10.1"
          stroke="var(--ni-eye)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
