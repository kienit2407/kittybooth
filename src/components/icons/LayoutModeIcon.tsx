import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function LayoutModeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <rect x="4" y="4" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.2" y="4" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="4" y="13.2" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
