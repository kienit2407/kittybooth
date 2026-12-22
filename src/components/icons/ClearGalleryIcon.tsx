import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function ClearGalleryIcon({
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
      <path
        d="M4.5 7H19.5M9.5 4.2H14.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M6.8 7L7.6 18.2C7.7 19.3 8.6 20.1 9.7 20.1H14.3C15.4 20.1 16.3 19.3 16.4 18.2L17.2 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 11.2L13.6 15.8M13.6 11.2L10.4 15.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
