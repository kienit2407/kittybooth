import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function LevelerGuideIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M3.5 12H8.2M15.8 12H20.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" />
    </svg>
  );
}
