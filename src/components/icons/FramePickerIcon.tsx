import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function FramePickerIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <rect x="4" y="3.5" width="16" height="17" rx="3" stroke="currentColor" strokeWidth="2.2" />
      <rect x="7.5" y="7" width="9" height="4.2" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="7.5" y="13.2" width="9" height="4.2" rx="1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
