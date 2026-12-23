import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Upload Photo icon. */
export function UploadSlotPhotoIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-5 w-5 shrink-0", className)}
      {...props}
    >
      <g className="ni-ears">
        <path
          d="M5.6 7.4L5.1 4.1C5 3.5 5.7 3.1 6.2 3.5L8.9 5.7Z"
          fill="var(--kb-sky)"
        />
        <path
          d="M18.4 7.4L18.9 4.1C19 3.5 18.3 3.1 17.8 3.5L15.1 5.7Z"
          fill="var(--kb-sky)"
        />
      </g>
      <rect x="3.8" y="5.6" width="16.4" height="14.6" rx="3.8" fill="var(--kb-sky)" />
      <rect x="6.4" y="8.2" width="11.2" height="9.4" rx="2.2" fill="var(--kb-surface-card)" />
      <path
        d="M12 10.2V15.6M9.3 12.9H14.7"
        stroke="var(--kb-strawberry)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16.8" cy="17.8" r="2.6" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="9.6" cy="7" r="0.6" fill="var(--kb-surface-card)" />
        <circle cx="14.4" cy="7" r="0.6" fill="var(--kb-surface-card)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9 7.2C9.3 6.7 9.9 6.7 10.2 7.2M13.8 7.2C14.1 6.7 14.7 6.7 15 7.2"
          stroke="var(--kb-surface-card)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
