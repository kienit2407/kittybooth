import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function LandingStepPrintIcon({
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
          d="M6.2 7.8L5.7 4.1C5.6 3.5 6.3 3.1 6.8 3.5L9.7 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.8 7.8L18.3 4.1C18.4 3.5 17.7 3.1 17.2 3.5L14.3 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3.2" y="6.2" width="17.6" height="8.2" rx="3.2" fill="var(--ni-main)" />
      <rect x="7" y="11.4" width="10" height="9.4" rx="2.2" fill="var(--ni-cut)" />
      <rect x="8.6" y="13.1" width="6.8" height="2.6" rx="0.9" fill="var(--ni-soft)" />
      <rect x="8.6" y="16.7" width="6.8" height="2.6" rx="0.9" fill="var(--ni-main)" />
      <circle cx="17.4" cy="9.4" r="1" fill="var(--ni-cut)" />
    </svg>
  );
}
