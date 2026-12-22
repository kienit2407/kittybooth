import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ToastWarningIcon({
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
        d="M10.4 4.5L3.6 16.7C2.9 17.9 3.8 19.5 5.2 19.5H18.8C20.2 19.5 21.1 17.9 20.4 16.7L13.6 4.5C12.9 3.2 11.1 3.2 10.4 4.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.4V13.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.2" r="1.1" fill="currentColor" />
    </svg>
  );
}
