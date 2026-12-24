import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function PhotoSlotBadgeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={cn("size-3 shrink-0", className)} {...props}>
      <path d="M3 6V2.8L6 4.5H10L13 2.8V6" fill="var(--kb-strawberry-soft)" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="2" y="5" width="12" height="9" rx="2" fill="var(--kb-surface-card)" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10.7" cy="7.8" r="1" fill="var(--kb-butter)" />
      <path d="m3.8 12 3.1-3 2.1 2 1.6-1.3 1.6 2.3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
