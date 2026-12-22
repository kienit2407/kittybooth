import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorFrameTabIcon({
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
        x="4.5"
        y="3"
        width="15"
        height="18"
        rx="3"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="8"
        y="6.4"
        width="8"
        height="4.6"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <rect
        x="8"
        y="13"
        width="8"
        height="4.6"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="2.1"
      />
    </svg>
  );
}
