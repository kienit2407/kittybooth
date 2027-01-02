import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function FaceEffectIcon({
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
          d="M6.4 9.5L5.3 5.9C5.1 5.2 5.9 4.7 6.5 5.1L9.4 7.4Z"
          fill="var(--kb-peach-deep, var(--kb-strawberry))"
        />
        <path
          d="M17.6 9.5L18.7 5.9C18.9 5.2 18.1 4.7 17.5 5.1L14.6 7.4Z"
          fill="var(--kb-peach-deep, var(--kb-strawberry))"
        />
      </g>
      <circle cx="12" cy="13.4" r="7" fill="var(--kb-butter)" />
      <circle cx="12" cy="13.8" r="5.1" fill="var(--kb-butter-soft)" />
      <circle cx="9.4" cy="12" r="1.25" fill="var(--kb-ink-deep)" />
      <circle cx="14.6" cy="12" r="1.25" fill="var(--kb-ink-deep)" />
      <path
        d="M8.7 15.2C9.5 17.2 14.5 17.2 15.3 15.2C14.1 15.7 9.9 15.7 8.7 15.2Z"
        fill="var(--kb-strawberry)"
        stroke="var(--kb-ink-deep)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M20.2 3.2L20.8 4.8L22.4 5.4L20.8 6L20.2 7.6L19.6 6L18 5.4L19.6 4.8L20.2 3.2Z"
        fill="var(--kb-strawberry)"
      />
    </svg>
  );
}
