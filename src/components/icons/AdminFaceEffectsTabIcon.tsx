import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminFaceEffectsTabIcon({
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
          d="M6.8 8.3L5.4 4.8C5.1 4.1 5.9 3.6 6.5 4L9.5 6.3Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.2 8.3L18.6 4.8C18.9 4.1 18.1 3.6 17.5 4L14.5 6.3Z"
          fill="var(--ni-main)"
        />
      </g>
      <circle cx="12" cy="13.2" r="7.4" fill="var(--ni-main)" />
      <circle cx="12" cy="13.8" r="5.2" fill="var(--ni-soft)" />
      <circle cx="9.6" cy="12" r="1.15" fill="var(--ni-cut)" />
      <circle cx="14.4" cy="12" r="1.15" fill="var(--ni-cut)" />
      <path
        d="M8.8 14.8C9.8 17 14.2 17 15.2 14.8"
        stroke="var(--ni-cut)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
