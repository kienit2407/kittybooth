import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Cat-Face Info Toast Icon. */
export function ToastInfoIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-6 shrink-0", className)}
      {...props}
    >
      <path
        d="M5.2 9.4L4.6 4.8C4.5 4.1 5.3 3.7 5.9 4.1L9.6 6.8C11.1 6.3 12.9 6.3 14.4 6.8L18.1 4.1C18.7 3.7 19.5 4.1 19.4 4.8L18.8 9.4C20.2 10.9 21 12.8 20.6 15C20 18.6 16.4 20.8 12 20.8C7.6 20.8 4 18.6 3.4 15C3 12.8 3.8 10.9 5.2 9.4Z"
        fill="currentColor"
      />
      <circle cx="9.1" cy="13" r="1.35" fill="var(--kb-surface-card)" />
      <circle cx="14.9" cy="13" r="1.35" fill="var(--kb-surface-card)" />
      <path
        d="M10.6 15.8Q12 16.9 13.4 15.8"
        stroke="var(--kb-surface-card)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="19.5" cy="5.5" r="2.2" fill="var(--kb-butter)" />
    </svg>
  );
}
