import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function BasicColorPaletteIcon({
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
        d="M12 3.8C7.2 3.8 3.5 7.4 3.5 12C3.5 16.6 7.2 20.2 11.8 20.2H13C14.3 20.2 15.2 19.3 15.2 18.2C15.2 17.5 14.9 17 14.6 16.6C14.3 16.2 14.6 15.4 15.3 15.4H17C19 15.4 20.5 13.9 20.5 12C20.5 7.5 16.7 3.8 12 3.8Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="8.2" cy="11.2" r="1.2" fill="currentColor" />
      <circle cx="11.3" cy="8.2" r="1.2" fill="currentColor" />
      <circle cx="15.2" cy="9.4" r="1.2" fill="currentColor" />
    </svg>
  );
}
