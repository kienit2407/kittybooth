import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Pose Guide Mascot icon. */
export function PoseGuideIcon({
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
          d="M7.6 7.4L7 4.2C6.9 3.6 7.6 3.2 8.1 3.6L10.3 5.5Z"
          fill="var(--kb-peach-deep)"
        />
        <path
          d="M16.4 7.4L17 4.2C17.1 3.6 16.4 3.2 15.9 3.6L13.7 5.5Z"
          fill="var(--kb-peach-deep)"
        />
      </g>
      <circle cx="12" cy="9.4" r="4.8" fill="var(--kb-peach)" />
      <path
        d="M5.6 14.8C7.4 13.6 9.5 14.2 12 14.2C14.5 14.2 16.6 13.6 18.4 14.8C19.2 15.4 18.8 16.8 17.8 16.9L15.4 17.1V20.2C15.4 20.9 14.8 21.4 14.1 21.4H9.9C9.2 21.4 8.6 20.9 8.6 20.2V17.1L6.2 16.9C5.2 16.8 4.8 15.4 5.6 14.8Z"
        fill="var(--kb-mint)"
      />
      <circle cx="12" cy="17.3" r="1.2" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="10.4" cy="9.3" r="0.8" fill="var(--kb-ink-deep)" />
        <circle cx="13.6" cy="9.3" r="0.8" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.6 9.6C10 8.9 10.8 8.9 11.2 9.6M12.8 9.6C13.2 8.9 14 8.9 14.4 9.6"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
