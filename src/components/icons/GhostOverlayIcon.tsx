import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function GhostOverlayIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M6.5 19.2V11.2C6.5 7.9 9 5.2 12 5.2C15 5.2 17.5 7.9 17.5 11.2V19.2L15.3 17.7L13.1 19.2L12 18.2L10.9 19.2L8.7 17.7L6.5 19.2Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="10.2" cy="11.2" r="1" fill="currentColor" />
      <circle cx="13.8" cy="11.2" r="1" fill="currentColor" />
    </svg>
  );
}
