import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function GalleryAlbumNavIcon({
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
      <rect
        x="6.2"
        y="5.2"
        width="13.8"
        height="15.2"
        rx="3"
        transform="rotate(6 13 12.8)"
        fill="var(--ni-soft)"
      />
      <g className="ni-ears">
        <path
          d="M5.5 7.4L5.2 4.1C5.1 3.5 5.8 3.2 6.3 3.6L8.7 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M15.3 7.4L15.6 4.1C15.7 3.5 15 3.2 14.5 3.6L12.1 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect
        x="3.6"
        y="6.2"
        width="13.6"
        height="14.6"
        rx="3.2"
        fill="var(--ni-main)"
      />
      <rect
        x="5.6"
        y="8.2"
        width="9.6"
        height="7.4"
        rx="1.8"
        fill="var(--ni-cut)"
      />
      <circle cx="8.2" cy="10.7" r="1.1" fill="var(--ni-soft)" />
      <path
        d="M6.4 14.9L9.4 12.1L11.5 13.8L13 12.5L14.6 14.9Z"
        fill="var(--ni-main)"
      />
      <rect
        x="7.6"
        y="17.4"
        width="5.6"
        height="1.4"
        rx="0.7"
        fill="var(--ni-cut)"
      />
    </svg>
  );
}
