import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorSlotsTabIcon({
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
        x="3.5"
        y="3.5"
        width="7.2"
        height="7.2"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="13.3"
        y="3.5"
        width="7.2"
        height="7.2"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="3.5"
        y="13.3"
        width="7.2"
        height="7.2"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M14.2 16.9H19.8M17 14.1V19.7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
