import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Quick Share Bubble icon. */
export function QuickShareIcon({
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
          d="M6.4 8.2L5.9 5C5.8 4.4 6.5 4 7 4.4L9.5 6.4Z"
          fill="var(--kb-sky)"
        />
        <path
          d="M17.6 8.2L18.1 5C18.2 4.4 17.5 4 17 4.4L14.5 6.4Z"
          fill="var(--kb-sky)"
        />
      </g>
      <rect x="4.2" y="6.2" width="15.6" height="12.2" rx="4.2" fill="var(--kb-sky)" />
      <path d="M9.4 18.2L7.4 20.8L12.8 18.4Z" fill="var(--kb-sky)" />
      <path
        d="M12 14.6V9.8M12 9.8L9.8 12M12 9.8L14.2 12"
        stroke="var(--kb-surface-card)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="ni-eyes-open">
        <circle cx="8.4" cy="14.4" r="0.7" fill="var(--kb-butter)" />
        <circle cx="15.6" cy="14.4" r="0.7" fill="var(--kb-butter)" />
      </g>
      <g className="ni-eyes-happy">
        <circle cx="8.4" cy="14.4" r="1" fill="var(--kb-butter-soft)" />
        <circle cx="15.6" cy="14.4" r="1" fill="var(--kb-butter-soft)" />
      </g>
    </svg>
  );
}
