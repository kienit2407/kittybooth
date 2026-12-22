import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function PreviewSampleIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M3.5 12C5.4 8.2 8.4 6.5 12 6.5C15.6 6.5 18.6 8.2 20.5 12C18.6 15.8 15.6 17.5 12 17.5C8.4 17.5 5.4 15.8 3.5 12Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="2.6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
