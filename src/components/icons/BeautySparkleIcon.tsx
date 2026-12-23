import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Beauty Sparkle icon. */
export function BeautySparkleIcon({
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
          d="M7.6 9.4L6.8 6.4C6.7 5.8 7.4 5.4 7.9 5.8L10.2 7.8Z"
          fill="var(--kb-strawberry)"
        />
        <path
          d="M15.4 9.4L16.2 6.4C16.3 5.8 15.6 5.4 15.1 5.8L12.8 7.8Z"
          fill="var(--kb-strawberry)"
        />
      </g>
      <circle cx="11.5" cy="13.2" r="6.4" fill="var(--kb-strawberry)" />
      <circle cx="11.5" cy="13.6" r="4.6" fill="var(--kb-strawberry-soft)" />
      <path
        d="M18.8 3.8L19.6 6.2L22 7L19.6 7.8L18.8 10.2L18 7.8L15.6 7L18 6.2L18.8 3.8Z"
        fill="var(--kb-butter-deep)"
      />
      <circle cx="5" cy="17.8" r="1.4" fill="var(--kb-butter)" />
      <g className="ni-eyes-open">
        <circle cx="9.7" cy="13.2" r="0.85" fill="var(--kb-ink-deep)" />
        <circle cx="13.3" cy="13.2" r="0.85" fill="var(--kb-ink-deep)" />
      </g>
      <g className="ni-eyes-happy">
        <path
          d="M8.9 13.5C9.3 12.8 10.1 12.8 10.5 13.5M12.5 13.5C12.9 12.8 13.7 12.8 14.1 13.5"
          stroke="var(--kb-ink-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
