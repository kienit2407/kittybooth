import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Playful KittyBooth chunky pill-circle forward arrow with a mini 4-point sparkle accent.
 */
export function ProceedEditorIcon({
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
      <circle cx="12" cy="12" r="9.4" fill="currentColor" opacity="0.16" />
      <path
        d="M7.4 12H16.2M12.6 8.2L16.8 12L12.6 15.8"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2 3.2L19.9 5L21.7 5.7L19.9 6.4L19.2 8.2L18.5 6.4L16.7 5.7L18.5 5Z"
        fill="var(--kb-strawberry)"
      />
    </svg>
  );
}
