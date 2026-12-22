import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function SoundMutedIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M4.5 9.5H8L13 5.5V18.5L8 14.5H4.5C3.9 14.5 3.5 14.1 3.5 13.5V10.5C3.5 9.9 3.9 9.5 4.5 9.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M16.2 9.5L20.8 14.5M20.8 9.5L16.2 14.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
