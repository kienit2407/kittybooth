import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Speech Bubble Text (Aa) icon. */
export function EditorTextTabIcon({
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
          d="M5.5 8.2L4.9 4.5C4.8 3.9 5.5 3.5 6 3.9L9.2 6.3Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.5 8.2L19.1 4.5C19.2 3.9 18.5 3.5 18 3.9L14.8 6.3Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3.2" y="6" width="17.6" height="12.6" rx="4.2" fill="var(--ni-main)" />
      <path d="M8.5 18.2L6.6 21.2L12.2 18.4Z" fill="var(--ni-soft)" />
      <path
        d="M8.3 15.2L10.7 9.4L13.1 15.2M9.2 13.4H12.2"
        stroke="var(--ni-cut)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15.8" cy="13.8" r="1.4" fill="var(--ni-cut)" />
      <path
        d="M17.2 12.2V15.2"
        stroke="var(--ni-cut)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
