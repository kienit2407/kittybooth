import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Frame Picker icon. */
export function FramePickerIcon({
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
          d="M6.4 6.8L5.9 3.6C5.8 3 6.5 2.6 7 3L9.6 5Z"
          fill="var(--kb-strawberry)"
        />
        <path
          d="M17.6 6.8L18.1 3.6C18.2 3 17.5 2.6 17 3L14.4 5Z"
          fill="var(--kb-strawberry)"
        />
      </g>
      <rect x="5.2" y="4.8" width="13.6" height="16.4" rx="3.4" fill="var(--kb-strawberry)" />
      <rect x="7.6" y="7.4" width="8.8" height="4.8" rx="1.4" fill="var(--kb-surface-card)" />
      <rect x="7.6" y="13.4" width="8.8" height="4.8" rx="1.4" fill="var(--kb-butter-soft)" />
      <g className="ni-eyes-open">
        <circle cx="10.4" cy="9.8" r="0.8" fill="var(--kb-ink-deep)" />
        <circle cx="13.6" cy="9.8" r="0.8" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.6 10.1C10 9.4 10.8 9.4 11.2 10.1M12.8 10.1C13.2 9.4 14 9.4 14.4 10.1"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
