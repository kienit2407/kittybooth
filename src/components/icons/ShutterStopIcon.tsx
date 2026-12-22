import type { SVGProps } from "react";

/** Dedicated Tier-2 icon for stopping an active auto-sequence capture. */
export function ShutterStopIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="6.5"
        y="6.5"
        width="11"
        height="11"
        rx="2.8"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
