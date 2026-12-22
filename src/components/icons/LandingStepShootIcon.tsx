import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function LandingStepShootIcon({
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
          d="M5.4 8.8L4.9 4.7C4.8 4.1 5.5 3.7 6 4.1L9.2 6.5Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.6 8.8L19.1 4.7C19.2 4.1 18.5 3.7 18 4.1L14.8 6.5Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3" y="7" width="18" height="13" rx="4" fill="var(--ni-main)" />
      <rect x="6" y="10" width="5.2" height="7" rx="1.6" fill="var(--ni-cut)" />
      <rect x="12.8" y="10" width="5.2" height="7" rx="1.6" fill="var(--ni-soft)" />
      <circle cx="8.6" cy="13.5" r="1.4" fill="var(--ni-main)" />
      <g className="ni-eyes-open">
        <circle cx="14.6" cy="13.4" r="0.65" fill="var(--ni-eye)" />
        <circle cx="16.2" cy="13.4" r="0.65" fill="var(--ni-eye)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M14 13.7C14.3 13.1 14.9 13.1 15.2 13.7M15.6 13.7C15.9 13.1 16.5 13.1 16.8 13.7"
          stroke="var(--ni-eye)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
