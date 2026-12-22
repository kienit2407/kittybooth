import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function HealthPulseIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M3.5 12.5H7.2L9.5 6.5L13.4 17.5L15.8 11.2L17.4 12.5H20.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
