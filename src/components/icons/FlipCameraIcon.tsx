import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Cute KittyBooth cat-ear camera flip icon with circular swap arrows.
 */
export function FlipCameraIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path
        d="M5.2 10.6C5.8 7.5 8.5 5.2 11.9 5.2C14.5 5.2 16.7 6.5 17.9 8.5"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M18.3 5.2V8.8H14.7"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.8 13.4C18.2 16.5 15.5 18.8 12.1 18.8C9.5 18.8 7.3 17.5 6.1 15.5"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M5.7 18.8V15.2H9.3"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cute mini cat silhouette inside flip ring */}
      <path
        d="M9.6 10.8L9.3 9.1L10.8 10H13.2L14.7 9.1L14.4 10.8C15 11.3 15.2 12.2 15 13C14.8 14.1 13.6 14.8 12 14.8C10.4 14.8 9.2 14.1 9 13C8.8 12.2 9 11.3 9.6 10.8Z"
        fill="var(--kb-strawberry)"
      />
      <circle cx="11" cy="12.2" r="0.65" fill="#ffffff" />
      <circle cx="13" cy="12.2" r="0.65" fill="#ffffff" />
    </svg>
  );
}
