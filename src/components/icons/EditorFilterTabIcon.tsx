import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorFilterTabIcon({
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
      <circle cx="12" cy="8.5" r="4.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="8.5" cy="14.8" r="4.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="15.5" cy="14.8" r="4.5" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
