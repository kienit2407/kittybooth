import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ApplyAllSlotsIcon({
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
        x="4"
        y="4"
        width="6.5"
        height="6.5"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="13.5"
        y="4"
        width="6.5"
        height="6.5"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="4"
        y="13.5"
        width="6.5"
        height="6.5"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M14 16.8L16 18.8L20 14.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
