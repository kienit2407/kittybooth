import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorEffectTabIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M4.5 12C4.5 7.6 7.8 4.5 12 4.5C16.2 4.5 19.5 7.6 19.5 12C19.5 16.4 16.4 19.5 12 19.5C7.6 19.5 4.5 16.4 4.5 12Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="10.4" r="1.2" fill="currentColor" />
      <circle cx="14.8" cy="10.4" r="1.2" fill="currentColor" />
      <path
        d="M8.4 14.3C9.6 16.4 14.4 16.4 15.6 14.3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19.2 4.5L21 6.3M21 4.5L19.2 6.3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
