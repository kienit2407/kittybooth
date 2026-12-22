import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function LandingStepDecorIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-6 w-6", className)}
      {...props}
    >
      <g className="ni-ears">
        <path
          d="M6.4 8.2L6.1 4.3C6.1 3.7 6.8 3.4 7.3 3.8L10.1 6.2Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.6 8.2L17.9 4.3C17.9 3.7 17.2 3.4 16.7 3.8L13.9 6.2Z"
          fill="var(--ni-main)"
        />
      </g>
      <path
        d="M12 5.8C7.1 5.8 3.5 9.1 3.5 13.1C3.5 17 6.8 19.8 10.9 19.8H13.1C14.4 19.8 15.1 18.8 14.8 17.7C14.5 16.8 15.1 16 16 16H17.4C19.3 16 20.5 14.6 20.5 12.8C20.5 8.8 16.8 5.8 12 5.8Z"
        fill="var(--ni-main)"
      />
      <circle cx="8.2" cy="11.6" r="1.4" fill="var(--ni-cut)" />
      <circle cx="12" cy="9.8" r="1.4" fill="var(--ni-cut)" />
      <circle cx="15.8" cy="11.6" r="1.4" fill="var(--ni-soft)" />
      <circle cx="9.2" cy="15.6" r="1.5" fill="var(--ni-cut)" />
    </svg>
  );
}
