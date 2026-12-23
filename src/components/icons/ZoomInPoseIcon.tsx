import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Custom KittyBooth zoom-in (+) icon for Pose lightbox viewer. */
export function ZoomInPoseIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M12 6V18M6 12H18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
