import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ZoneNeckMouthIcon({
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
        y="6.2"
        width="15"
        height="6.6"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M12.5 12.8V19.2M16.8 12.8V18.4M12.5 17.5H16.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 9.5H15.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
