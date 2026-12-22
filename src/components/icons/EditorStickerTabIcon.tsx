import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Face Peel Sticker icon. */
export function EditorStickerTabIcon({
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
          d="M5.6 9.4L4.8 4.8C4.7 4.1 5.5 3.7 6.1 4.2L9.8 7Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.4 9.4L19.2 4.8C19.3 4.1 18.5 3.7 17.9 4.2L14.2 7Z"
          fill="var(--ni-main)"
        />
      </g>
      <path
        d="M4 12.2C4 8.2 7.6 6.4 12 6.4C16.4 6.4 20 8.2 20 12.2C20 14.5 18.7 16.5 16.6 18.4L14 20.6C13.4 20.8 12.7 20.9 12 20.9C7.6 20.9 4 17.8 4 12.2Z"
        fill="var(--ni-main)"
      />
      <path d="M14.2 20.6V16.6C14.2 15.6 15 14.8 16 14.8H19.6Z" fill="var(--ni-soft)" />
      <g className="ni-eyes-open">
        <circle cx="9.2" cy="12" r="1" fill="var(--ni-cut)" />
        <circle cx="14.8" cy="12" r="1" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M8.3 12.3C8.7 11.4 9.7 11.4 10.1 12.3M13.9 12.3C14.3 11.4 15.3 11.4 15.7 12.3"
          stroke="var(--ni-cut)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M10.8 14.2Q12 15.2 13.2 14.2"
        stroke="var(--ni-cut)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
