import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function UploadSlotPhotoIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <rect x="4" y="4.5" width="16" height="15" rx="3.5" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M12 8.5V15.5M8.5 12H15.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
