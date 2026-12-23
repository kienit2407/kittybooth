import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Fill Light Sun Ring icon. */
export function FillLightIcon({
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
          d="M7.6 8.6L6.9 5.5C6.8 4.9 7.5 4.5 8 4.9L10.4 6.9Z"
          fill="var(--kb-butter-deep)"
        />
        <path
          d="M16.4 8.6L17.1 5.5C17.2 4.9 16.5 4.5 16 4.9L13.6 6.9Z"
          fill="var(--kb-butter-deep)"
        />
      </g>
      <g stroke="var(--kb-butter-deep)" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2.4V3.8M12 20.2V21.6M2.4 12.6H3.8M20.2 12.6H21.6M5.1 19.2L6.1 18.2M17.9 18.2L18.9 19.2" />
      </g>
      <circle cx="12" cy="12.6" r="6" fill="var(--kb-butter)" />
      <circle cx="12" cy="12.6" r="4.1" fill="var(--kb-surface-card)" />
      <g className="ni-eyes-open">
        <circle cx="10.4" cy="12.5" r="0.8" fill="var(--kb-ink-deep)" />
        <circle cx="13.6" cy="12.5" r="0.8" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M9.6 12.8C10 12.1 10.8 12.1 11.2 12.8M12.8 12.8C13.2 12.1 14 12.1 14.4 12.8"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
