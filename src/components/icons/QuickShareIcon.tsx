import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function QuickShareIcon({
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
        d="M12 14.2V4.2M12 4.2L8.4 7.8M12 4.2L15.6 7.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 11.2H5.5C4.4 11.2 3.5 12.1 3.5 13.2V18C3.5 19.1 4.4 20 5.5 20H18.5C19.6 20 20.5 19.1 20.5 18V13.2C20.5 12.1 19.6 11.2 18.5 11.2H17.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
