import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function StoryExportIcon({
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
        x="6"
        y="2.8"
        width="12"
        height="18.4"
        rx="3"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="9.3"
        y="6.2"
        width="5.4"
        height="9.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M10.2 18.4H13.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
