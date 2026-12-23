import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminPosesTabIcon({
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
          d="M7.2 7.8L6 4.4C5.7 3.7 6.5 3.3 7.1 3.7L9.8 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M16.8 7.8L18 4.4C18.3 3.7 17.5 3.3 16.9 3.7L14.2 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="4.5" y="6.2" width="15" height="14.6" rx="3.4" fill="var(--ni-main)" />
      <rect x="6.8" y="8.4" width="10.4" height="8.2" rx="1.8" fill="var(--ni-soft)" />
      <circle cx="12" cy="11.3" r="1.75" fill="var(--ni-cut)" />
      <path
        d="M9.1 16C9.6 14.3 10.7 13.7 12 13.7C13.3 13.7 14.4 14.3 14.9 16"
        stroke="var(--ni-cut)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.5 18.7H14.5"
        stroke="var(--ni-cut)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
