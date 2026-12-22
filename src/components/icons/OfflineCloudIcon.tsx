import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function OfflineCloudIcon({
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
        d="M7.5 18H17.2C19.3 18 21 16.4 21 14.4C21 12.6 19.7 11.2 18 10.9C17.6 8.2 15.3 6.2 12.5 6.2C11.4 6.2 10.4 6.5 9.6 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.7 10.5C4.1 11.1 3 12.6 3 14.4C3 16.4 4.7 18 6.8 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 4L20 20"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
