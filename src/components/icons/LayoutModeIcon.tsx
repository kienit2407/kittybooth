import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Layout Grid icon. */
export function LayoutModeIcon({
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
          d="M4.8 6.4L4.4 3.7C4.3 3.2 4.9 2.9 5.3 3.2L7.3 4.8Z"
          fill="var(--kb-peach-deep)"
        />
        <path
          d="M10.8 6.4L11.2 3.7C11.3 3.2 10.7 2.9 10.3 3.2L8.3 4.8Z"
          fill="var(--kb-peach-deep)"
        />
      </g>
      <rect x="4" y="4.8" width="7.4" height="7.4" rx="2.2" fill="var(--kb-peach-deep)" />
      <rect x="12.8" y="4.8" width="7.2" height="7.4" rx="2.2" fill="var(--kb-strawberry-soft)" stroke="var(--kb-strawberry)" strokeWidth="1.2" />
      <rect x="4" y="13.4" width="7.4" height="7" rx="2.2" fill="var(--kb-butter-soft)" stroke="var(--kb-butter-deep)" strokeWidth="1.2" />
      <rect x="12.8" y="13.4" width="7.2" height="7" rx="2.2" fill="var(--kb-strawberry)" />
      <g className="ni-eyes-open">
        <circle cx="6.6" cy="8.5" r="0.7" fill="var(--kb-surface-card)" />
        <circle cx="8.8" cy="8.5" r="0.7" fill="var(--kb-surface-card)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M6.1 8.8C6.4 8.2 6.9 8.2 7.2 8.8M8.3 8.8C8.6 8.2 9.1 8.2 9.4 8.8"
          stroke="var(--kb-surface-card)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
