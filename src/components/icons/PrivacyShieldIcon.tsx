import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function PrivacyShieldIcon({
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
        d="M12 3.4L18.8 6.1V11.8C18.8 16 15.9 19.2 12 20.6C8.1 19.2 5.2 16 5.2 11.8V6.1L12 3.4Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect
        x="9.5"
        y="11"
        width="5"
        height="4.2"
        rx="1.1"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M10.6 11V9.6C10.6 8.8 11.2 8.2 12 8.2C12.8 8.2 13.4 8.8 13.4 9.6V11"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
