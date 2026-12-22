import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function VerifiedBadgeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M12 3.5L14.6 5.1L17.6 5.2L18.8 8L20.8 10.2L19.8 13L20.4 16L17.8 17.5L16.2 20L13.2 19.6L10.5 20.8L8.4 18.6L5.5 18L4.9 15L3.2 12.6L4.6 9.9L4.5 6.9L7.4 6L9.5 3.8L12 3.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 12.3L11 14.5L15.4 9.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
