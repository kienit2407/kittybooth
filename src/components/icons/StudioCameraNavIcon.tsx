import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function StudioCameraNavIcon({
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
          d="M5.5 8.5L4.8 4.4C4.7 3.7 5.4 3.3 6 3.7L9.5 6.4Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.5 8.5L19.2 4.4C19.3 3.7 18.6 3.3 18 3.7L14.5 6.4Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect
        x="3"
        y="6.8"
        width="18"
        height="13.2"
        rx="4.2"
        fill="var(--ni-main)"
      />
      <rect
        x="9.2"
        y="5.2"
        width="5.6"
        height="2.4"
        rx="1.2"
        fill="var(--ni-soft)"
      />
      <circle cx="12" cy="13.5" r="4.1" fill="var(--ni-cut)" />
      <circle cx="12" cy="13.5" r="2.5" fill="var(--ni-soft)" />
      <circle cx="17.2" cy="10" r="1" fill="var(--ni-cut)" />
      <g className="ni-eyes-open">
        <circle cx="11.1" cy="13.4" r="0.7" fill="var(--ni-eye)" />
        <circle cx="12.9" cy="13.4" r="0.7" fill="var(--ni-eye)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M10.4 13.7C10.7 13.1 11.4 13.1 11.7 13.7M12.3 13.7C12.6 13.1 13.3 13.1 13.6 13.7"
          stroke="var(--ni-eye)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
