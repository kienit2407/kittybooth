import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function BeautySparkleIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M11 4.2L12.7 8.8L17.3 10.5L12.7 12.2L11 16.8L9.3 12.2L4.7 10.5L9.3 8.8L11 4.2Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M17.8 14.5L18.6 16.6L20.7 17.4L18.6 18.2L17.8 20.3L17 18.2L14.9 17.4L17 16.6L17.8 14.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
