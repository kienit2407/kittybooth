import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorTextTabIcon({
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
        d="M4 18.5L8.4 5.5H9.6L14 18.5M5.8 14.2H12.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.8 13.6C16.2 12.6 17.2 12 18.3 12C19.6 12 20.5 12.8 20.5 14.1V18.5M20.5 16.2C19.8 15.6 18.9 15.3 17.9 15.4C16.6 15.5 15.7 16.2 15.7 17.1C15.7 18 16.6 18.6 17.8 18.6C19.1 18.6 20.1 18 20.5 17.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
