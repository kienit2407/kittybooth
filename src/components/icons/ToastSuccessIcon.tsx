import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Exclusive KittyBooth Cat-Face Success Toast Icon. */
export function ToastSuccessIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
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
      <path
        d="M7.6 13.3C8.2 12.1 9.8 12.1 10.4 13.3M13.6 13.3C14.2 12.1 15.8 12.1 16.4 13.3"
        stroke="var(--kb-surface-card)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M10.4 16.1Q12 17.5 13.6 16.1"
        stroke="var(--kb-surface-card)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
