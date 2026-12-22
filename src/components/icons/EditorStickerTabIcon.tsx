import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function EditorStickerTabIcon({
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
        d="M12 3.5C7.3 3.5 3.5 7.3 3.5 12C3.5 16.7 7.3 20.5 12 20.5H13.5C17.4 20.5 20.5 17.4 20.5 13.5V12C20.5 7.3 16.7 3.5 12 3.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M14 20.2V16C14 14.9 14.9 14 16 14H20.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="10.2" r="1.1" fill="currentColor" />
      <circle cx="14.5" cy="10.2" r="1.1" fill="currentColor" />
    </svg>
  );
}
