import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ApproveFrameIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M12 3.8L18.8 6.4V11.8C18.8 16.2 15.8 19.2 12 20.4C8.2 19.2 5.2 16.2 5.2 11.8V6.4L12 3.8Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.2L11.2 14.4L15.4 9.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
