import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminFaceAccessoriesTabIcon({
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
      <rect x="6.5" y="10.8" width="4.8" height="3.6" rx="1.2" fill="var(--ni-cut)" />
      <rect x="12.7" y="10.8" width="4.8" height="3.6" rx="1.2" fill="var(--ni-cut)" />
      <path d="M11.3 12.4H12.7" stroke="var(--ni-cut)" strokeWidth="1.4" />
      <path
        d="M10.4 16.4C11.2 17.1 12.8 17.1 13.6 16.4"
        stroke="var(--ni-soft)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
