import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear 9:16 Story Export icon. */
export function StoryExportIcon({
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
          d="M7.2 6.2L6.7 3.2C6.6 2.6 7.3 2.3 7.8 2.7L10 4.5Z"
          fill="var(--kb-lavender)"
        />
        <path
          d="M16.8 6.2L17.3 3.2C17.4 2.6 16.7 2.3 16.2 2.7L14 4.5Z"
          fill="var(--kb-lavender)"
        />
      </g>
      <rect x="6" y="4.4" width="12" height="17" rx="3.2" fill="var(--kb-lavender)" />
      <rect x="8.2" y="7" width="7.6" height="10.4" rx="1.6" fill="var(--kb-surface-card)" />
      <circle cx="12" cy="19.3" r="0.95" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="10.5" cy="11.2" r="0.85" fill="var(--kb-ink-deep)" />
        <circle cx="13.5" cy="11.2" r="0.85" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.7 11.5C10.1 10.8 10.9 10.8 11.3 11.5M12.7 11.5C13.1 10.8 13.9 10.8 14.3 11.5"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
