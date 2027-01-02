import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ZoneEyesIcon({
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
        x="3.2"
        y="8.8"
        width="7.2"
        height="6.2"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="13.6"
        y="8.8"
        width="7.2"
        height="6.2"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M10.4 11.4H13.6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
