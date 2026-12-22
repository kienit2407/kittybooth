import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function FrameCatalogNavIcon({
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
          d="M6.4 6.6L6 3.5C5.9 2.9 6.6 2.6 7.1 3L9.5 5.2Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.6 6.6L18 3.5C18.1 2.9 17.4 2.6 16.9 3L14.5 5.2Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect
        x="4.5"
        y="5.2"
        width="15"
        height="16.2"
        rx="3.4"
        fill="var(--ni-main)"
      />
      <rect x="6.7" y="7.4" width="4.6" height="5.2" rx="1.2" fill="var(--ni-cut)" />
      <rect x="12.7" y="7.4" width="4.6" height="5.2" rx="1.2" fill="var(--ni-cut)" />
      <rect x="6.7" y="13.8" width="4.6" height="5.2" rx="1.2" fill="var(--ni-cut)" />
      <rect x="12.7" y="13.8" width="4.6" height="5.2" rx="1.2" fill="var(--ni-soft)" />
    </svg>
  );
}
