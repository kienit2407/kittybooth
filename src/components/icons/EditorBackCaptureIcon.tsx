import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Playful KittyBooth chunky pill-circle back arrow matching ProceedEditorIcon.
 */
export function EditorBackCaptureIcon({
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
      <circle cx="12" cy="12" r="9.4" fill="var(--kb-butter-soft)" stroke="currentColor" strokeWidth="1.5" opacity="0.95" />
      <path
        d="M15.8 12H8.4M11.6 8.4L7.8 12L11.6 15.6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
