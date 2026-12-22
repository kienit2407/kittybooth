import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function TimerCountdownIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path d="M9.5 3.5H14.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="13.2" r="7.2" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M12 9.4V13.4L14.8 15"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
