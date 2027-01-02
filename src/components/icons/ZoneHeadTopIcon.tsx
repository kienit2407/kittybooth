import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ZoneHeadTopIcon({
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
      <path
        d="M4.5 14.5C4.5 10 7.6 6.8 11.8 6.8C16 6.8 18.8 10 18.8 14.5H4.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 14.5H20.8C21.3 14.5 21.6 15.1 21.3 15.5C20.2 16.8 18.1 17.4 15 17.4H4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11.8" cy="5.4" r="1" fill="currentColor" />
    </svg>
  );
}
