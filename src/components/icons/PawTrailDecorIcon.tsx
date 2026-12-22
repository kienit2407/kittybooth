import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function PawTrailDecorIcon({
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
      <ellipse cx="12" cy="15.2" rx="4.6" ry="3.8" fill="currentColor" />
      <circle cx="6.8" cy="10.2" r="2.1" fill="currentColor" />
      <circle cx="10.2" cy="7.4" r="2.1" fill="currentColor" />
      <circle cx="14.2" cy="7.4" r="2.1" fill="currentColor" />
      <circle cx="17.4" cy="10.2" r="2.1" fill="currentColor" />
    </svg>
  );
}
