import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Playful KittyBooth retake circular arrow with pastel sparkle accent.
 */
export function RetakeShotIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-5 w-5 shrink-0", className)}
      {...props}
    >
      <circle cx="12.2" cy="12.2" r="8.6" fill="var(--kb-butter-soft)" opacity="0.8" />
      <path
        d="M5.6 12.2A6.6 6.6 0 1 1 7.9 17.2"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M5.2 7.8V12.2H9.6"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12.2" cy="12.2" r="1.8" fill="var(--kb-strawberry)" />
    </svg>
  );
}
