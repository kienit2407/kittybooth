import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function PoseGuideIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <circle cx="12" cy="6.2" r="2.5" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M6.8 11.4L12 10.2L17.2 8.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.2V15.4L9.2 20M12 15.4L15 20"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
