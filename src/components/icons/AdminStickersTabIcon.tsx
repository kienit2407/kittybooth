import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminStickersTabIcon({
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
          d="M6.8 8.3L5.4 4.8C5.1 4.1 5.9 3.6 6.5 4L9.5 6.3Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.2 8.3L18.6 4.8C18.9 4.1 18.1 3.6 17.5 4L14.5 6.3Z"
          fill="var(--ni-main)"
        />
      </g>
      <circle cx="12" cy="13.2" r="7.4" fill="var(--ni-main)" />
      <path
        d="M14.5 19.9C16.9 19 18.8 17.1 19.5 14.6H16.2C15.2 14.6 14.5 15.3 14.5 16.3V19.9Z"
        fill="var(--ni-soft)"
      />
      <g className="ni-eyes-open">
        <circle cx="9.6" cy="12.6" r="1.05" fill="var(--ni-cut)" />
        <circle cx="14.4" cy="12.6" r="1.05" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M8.4 12.8C8.9 12 10.1 12 10.6 12.8M13.4 12.8C13.9 12 15.1 12 15.6 12.8"
          stroke="var(--ni-cut)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M10.4 15.2C11.2 16 12.8 16 13.6 15.2"
        stroke="var(--ni-cut)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
