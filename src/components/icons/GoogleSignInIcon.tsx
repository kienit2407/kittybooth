import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function GoogleSignInIcon({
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
        d="M19.8 12.2H12.4V15.1H16.6C16.1 17.1 14.3 18.5 12 18.5C8.9 18.5 6.4 16 6.4 12.9C6.4 9.8 8.9 7.3 12 7.3C13.5 7.3 14.8 7.9 15.8 8.8L18 6.6C16.4 5.1 14.3 4.2 12 4.2C7.2 4.2 3.3 8.1 3.3 12.9C3.3 17.7 7.2 21.6 12 21.6C16.8 21.6 20.1 18.2 20.1 13.3C20.1 12.9 20 12.5 19.8 12.2Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
