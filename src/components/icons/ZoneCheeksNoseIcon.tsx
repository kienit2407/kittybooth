import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ZoneCheeksNoseIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <rect
        x="4.5"
        y="8.5"
        width="15"
        height="7"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M9.6 8.8V15.2M14.4 8.8V15.2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" />
    </svg>
  );
}
