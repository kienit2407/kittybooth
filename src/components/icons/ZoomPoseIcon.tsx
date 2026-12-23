import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ZoomPoseIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-5 w-5", className)}
      {...props}
    >
      <path d="M15 4h5v5" />
      <path d="M20 4l-6 6" />
      <path d="M9 20H4v-5" />
      <path d="M4 20l6-6" />
    </svg>
  );
}
