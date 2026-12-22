import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Color Filter Palette icon. */
export function EditorFilterTabIcon({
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
          d="M7.6 6.8L6.8 3.6C6.7 3 7.4 2.6 7.9 3L10.6 5.2Z"
          fill="var(--ni-main)"
        />
        <path
          d="M16.4 6.8L17.2 3.6C17.3 3 16.6 2.6 16.1 3L13.4 5.2Z"
          fill="var(--ni-main)"
        />
      </g>
      <circle cx="12" cy="10.2" r="5.4" fill="var(--ni-main)" />
      <circle cx="8.2" cy="15.8" r="4.6" fill="var(--ni-soft)" />
      <circle cx="15.8" cy="15.8" r="4.6" fill="var(--ni-soft)" />
      <circle cx="12" cy="14.6" r="2.2" fill="var(--ni-cut)" />
      <g className="ni-eyes-open">
        <circle cx="10.4" cy="9.6" r="0.8" fill="var(--ni-cut)" />
        <circle cx="13.6" cy="9.6" r="0.8" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.6 9.9C10 9.2 10.8 9.2 11.2 9.9M12.8 9.9C13.2 9.2 14 9.2 14.4 9.9"
          stroke="var(--ni-cut)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
