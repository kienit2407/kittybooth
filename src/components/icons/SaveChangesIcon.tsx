import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function SaveChangesIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M5.5 4.5H16L19.5 8V18.5C19.5 19.1 19.1 19.5 18.5 19.5H5.5C4.9 19.5 4.5 19.1 4.5 18.5V5.5C4.5 4.9 4.9 4.5 5.5 4.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 4.5V9.5H15V4.5M8.5 19.5V14H15.5V19.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
