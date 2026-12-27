import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function StackAlbumMenuIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("size-6 shrink-0", className)} {...props}>
    <path d="M5.5 8.4 5 4.6l3.6 2.1h6.8L19 4.6l-.5 3.8" fill="var(--kb-butter)" stroke="var(--kb-ink-deep)" strokeWidth="1.8" strokeLinejoin="round"/>
    <rect x="3.5" y="7.8" width="17" height="12" rx="5" fill="var(--kb-butter-soft)" stroke="var(--kb-ink-deep)" strokeWidth="1.8"/>
    {[7.5,12,16.5].map(x=><circle key={x} cx={x} cy="13.8" r="1.15" fill="var(--kb-ink-deep)"/>)}
  </svg>;
}
