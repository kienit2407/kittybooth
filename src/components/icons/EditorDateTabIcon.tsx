import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorDateTabIcon({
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
        y="5.5"
        width="17"
        height="15"
        rx="3"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M8 3.5V6.8M16 3.5V6.8M3.5 10.2H20.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8.5 14.8H11.5M14.5 14.8H15.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
