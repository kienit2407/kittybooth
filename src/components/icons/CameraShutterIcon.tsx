import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Bespoke KittyBooth cat-ear shutter camera icon with cute ears, plump body,
 * sparkling lens glint, and soft paw-dot flash. Designed to shine on primary strawberry CTAs.
 */
export function CameraShutterIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-6 w-6 shrink-0", className)}
      {...props}
    >
      {/* Cute cat ears sprouting from the top of the camera */}
      <g className="ni-ears" style={{ transformOrigin: "12px 7px" }}>
        <path
          d="M5.2 8.8L4.4 4.1C4.2 3.1 5.3 2.5 6.1 3.1L9.8 6.1Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M18.8 8.8L19.6 4.1C19.8 3.1 18.7 2.5 17.9 3.1L14.2 6.1Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Plump rounded camera body */}
      <rect
        x="2.6"
        y="6.4"
        width="18.8"
        height="13.6"
        rx="4.6"
        fill="currentColor"
      />

      {/* Inner ear highlights & lens cutout */}
      <circle cx="12" cy="13.2" r="4.4" fill="var(--kb-strawberry-deep)" opacity="0.88" />
      <circle cx="12" cy="13.2" r="2.6" fill="var(--kb-butter)" />
      <circle cx="13.1" cy="12.1" r="0.9" fill="#ffffff" />

      {/* Cute side whisker marks & tiny flash dot */}
      <circle cx="17.6" cy="9.6" r="1.15" fill="var(--kb-butter)" />
      <path
        d="M5.2 12.6H6.7M5.2 14.5H6.5"
        stroke="var(--kb-strawberry-deep)"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
