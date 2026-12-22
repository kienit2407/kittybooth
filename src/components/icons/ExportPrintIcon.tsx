import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ExportPrintIcon({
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
        d="M7 8V4.5C7 3.95 7.45 3.5 8 3.5H16C16.55 3.5 17 3.95 17 4.5V8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="3.5"
        y="8"
        width="17"
        height="8.5"
        rx="2.6"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M7.5 14.2H16.5V19.5C16.5 20.05 16.05 20.5 15.5 20.5H8.5C7.95 20.5 7.5 20.05 7.5 19.5V14.2Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
