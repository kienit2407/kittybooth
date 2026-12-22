import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function QrTransferIcon({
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
      <rect x="3.5" y="3.5" width="6.2" height="6.2" rx="1.4" stroke="currentColor" strokeWidth="2.2" />
      <rect x="14.3" y="3.5" width="6.2" height="6.2" rx="1.4" stroke="currentColor" strokeWidth="2.2" />
      <rect x="3.5" y="14.3" width="6.2" height="6.2" rx="1.4" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M14.3 14.3H16.8M20.2 14.3V16.8M14.3 18.2V20.2H17.2M20.2 20.2H20.3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
