import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function RecordVideoIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <rect x="3.5" y="6.8" width="12.5" height="10.4" rx="2.8" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M16 10.4L20.5 7.8V16.2L16 13.6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}
