import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function DeleteAllShotsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("size-5 shrink-0", className)} {...props}>
      <path d="M4 15V4.5A1.5 1.5 0 0 1 5.5 3H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="7" y="6" width="13" height="15" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="m11 11 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
