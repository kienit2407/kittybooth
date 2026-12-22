import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function DeleteRecordIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M4.5 7H19.5M9.5 7V4.8C9.5 4.3 9.9 4 10.4 4H13.6C14.1 4 14.5 4.3 14.5 4.8V7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 7L7.6 18.4C7.7 19.3 8.4 20 9.3 20H14.7C15.6 20 16.3 19.3 16.4 18.4L17.2 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 11.2V15.8M13.6 11.2V15.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
