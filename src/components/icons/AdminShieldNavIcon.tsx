import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminShieldNavIcon({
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
          d="M6.6 7.3L6.2 4C6.1 3.4 6.8 3 7.3 3.4L10 5.6Z"
          fill="var(--ni-main)"
        />
        <path
          d="M17.4 7.3L17.8 4C17.9 3.4 17.2 3 16.7 3.4L14 5.6Z"
          fill="var(--ni-main)"
        />
      </g>
      <path
        d="M5 7.4C5 6.3 5.9 5.5 7 5.5H17C18.1 5.5 19 6.3 19 7.4V12.5C19 16.6 16 19.6 12 21C8 19.6 5 16.6 5 12.5V7.4Z"
        fill="var(--ni-main)"
      />
      <path
        d="M12 8.7L13.1 11L15.6 11.4L13.8 13.1L14.2 15.6L12 14.4L9.8 15.6L10.2 13.1L8.4 11.4L10.9 11L12 8.7Z"
        fill="var(--ni-cut)"
      />
    </svg>
  );
}
