import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function TrashDropZoneIcon({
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
        d="M4.5 7H19.5M9.5 4.2H14.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M6.8 7L7.8 18.6C7.9 19.7 8.8 20.5 9.9 20.5H14.1C15.2 20.5 16.1 19.7 16.2 18.6L17.2 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 11V16.5M13.6 11V16.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
