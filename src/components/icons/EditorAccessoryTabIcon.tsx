import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorAccessoryTabIcon({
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
        d="M5.5 9.5L4.5 4.8L9 7.2M18.5 9.5L19.5 4.8L15 7.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="3.8"
        y="11.5"
        width="6.8"
        height="5.2"
        rx="2"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="13.4"
        y="11.5"
        width="6.8"
        height="5.2"
        rx="2"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M10.6 13.6H13.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
