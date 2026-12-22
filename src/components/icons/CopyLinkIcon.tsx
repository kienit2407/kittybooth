import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function CopyLinkIcon({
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
      <rect
        x="8.5"
        y="8.5"
        width="11"
        height="11.5"
        rx="2.4"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M15.2 8.5V6.4C15.2 5.1 14.1 4 12.8 4H6.4C5.1 4 4 5.1 4 6.4V13.2C4 14.5 5.1 15.6 6.4 15.6H8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
