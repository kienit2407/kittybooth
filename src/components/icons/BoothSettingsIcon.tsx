import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Duotone Cat-Ear Booth Settings Sliders icon. */
export function BoothSettingsIcon({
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
          d="M5.4 7.4L4.9 4.2C4.8 3.6 5.5 3.2 6 3.6L8.6 5.7Z"
          fill="var(--kb-sky)"
        />
        <path
          d="M18.6 7.4L19.1 4.2C19.2 3.6 18.5 3.2 18 3.6L15.4 5.7Z"
          fill="var(--kb-sky)"
        />
      </g>
      <rect x="3.6" y="5.6" width="16.8" height="14.6" rx="4" fill="var(--kb-sky-soft)" stroke="var(--kb-sky)" strokeWidth="1.5" />
      <path d="M6.8 10.4H17.2M6.8 15.6H17.2" stroke="var(--kb-sky)" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="9.8" cy="10.4" r="2.2" fill="var(--kb-strawberry)" />
      <circle cx="14.6" cy="15.6" r="2.2" fill="var(--kb-butter-deep)" />
      <g className="ni-eyes-open">
        <circle cx="9.8" cy="10.4" r="0.65" fill="var(--kb-surface-card)" />
        <circle cx="14.6" cy="15.6" r="0.65" fill="var(--kb-surface-card)" />
      </g>
      <g className="ni-eyes-happy">
        <circle cx="9.8" cy="10.4" r="0.9" fill="var(--kb-butter-soft)" />
        <circle cx="14.6" cy="15.6" r="0.9" fill="var(--kb-surface-card)" />
      </g>
    </svg>
  );
}
