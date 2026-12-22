import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ReturnHomeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M4 10.8L12 4.2L20 10.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.4 9.2V18.2C6.4 19.2 7.2 20 8.2 20H15.8C16.8 20 17.6 19.2 17.6 18.2V9.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 20V14.8C10.2 14.1 10.8 13.5 11.5 13.5H12.5C13.2 13.5 13.8 14.1 13.8 14.8V20"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
