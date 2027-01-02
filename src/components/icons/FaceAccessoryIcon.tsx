import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function FaceAccessoryIcon({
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
          d="M6.8 9.2L5.6 5.4C5.4 4.7 6.2 4.2 6.8 4.7L9.8 7.2Z"
          fill="var(--kb-lavender-deep, var(--kb-strawberry))"
        />
        <path
          d="M17.2 9.2L18.4 5.4C18.6 4.7 17.8 4.2 17.2 4.7L14.2 7.2Z"
          fill="var(--kb-lavender-deep, var(--kb-strawberry))"
        />
      </g>
      <circle cx="12" cy="13.5" r="6.8" fill="var(--kb-lavender-soft, var(--kb-strawberry-soft))" />
      <rect
        x="5.6"
        y="11"
        width="5.6"
        height="4"
        rx="1.6"
        fill="var(--kb-ink-deep)"
      />
      <rect
        x="12.8"
        y="11"
        width="5.6"
        height="4"
        rx="1.6"
        fill="var(--kb-ink-deep)"
      />
      <path
        d="M11.2 12.6H12.8"
        stroke="var(--kb-ink-deep)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7 12.2L8.4 13.6M14.2 12.2L15.6 13.6"
        stroke="var(--kb-surface-card)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M10.4 17.1C11.1 17.8 12.9 17.8 13.6 17.1"
        stroke="var(--kb-ink-deep)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
