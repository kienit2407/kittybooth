import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function CameraPermissionIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M4.5 8.5C4.5 7.4 5.4 6.5 6.5 6.5H8.5L9.8 4.8H14.2L15.5 6.5H17.5C18.6 6.5 19.5 7.4 19.5 8.5V17C19.5 18.1 18.6 19 17.5 19H6.5C5.4 19 4.5 18.1 4.5 17V8.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.8" r="3.2" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
