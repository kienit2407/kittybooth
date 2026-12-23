import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Tier-1 Duotone Cat-Ear Community Submissions Inbox icon. */
export function AdminSubmissionsTabIcon({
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
          d="M5.5 7.4L5 4.2C4.9 3.6 5.6 3.2 6.1 3.6L8.8 5.7Z"
          fill="var(--ni-main)"
        />
        <path
          d="M18.5 7.4L19 4.2C19.1 3.6 18.4 3.2 17.9 3.6L15.2 5.7Z"
          fill="var(--ni-main)"
        />
      </g>
      <rect x="3.8" y="5.6" width="16.4" height="14.6" rx="3.8" fill="var(--ni-main)" />
      <path
        d="M4.8 13.8H8.6L10.2 16H13.8L15.4 13.8H19.2V17C19.2 18.6 17.9 19.8 16.3 19.8H7.7C6.1 19.8 4.8 18.6 4.8 17V13.8Z"
        fill="var(--ni-soft)"
      />
      <path
        d="M12 8.2V12.8M12 12.8L9.8 10.7M12 12.8L14.2 10.7"
        stroke="var(--ni-cut)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="ni-eyes-open">
        <circle cx="8.2" cy="17.2" r="0.7" fill="var(--ni-cut)" />
        <circle cx="15.8" cy="17.2" r="0.7" fill="var(--ni-cut)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M7.5 17.5C7.9 16.9 8.5 16.9 8.9 17.5M15.1 17.5C15.5 16.9 16.1 16.9 16.5 17.5"
          stroke="var(--ni-cut)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
