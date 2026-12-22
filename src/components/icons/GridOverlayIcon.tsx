import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function GridOverlayIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M9.3 4.5V19.5M14.7 4.5V19.5M4.5 9.3H19.5M4.5 14.7H19.5"
        stroke="currentColor"
        strokeWidth="2.0"
        strokeLinecap="round"
      />
    </svg>
  );
}
