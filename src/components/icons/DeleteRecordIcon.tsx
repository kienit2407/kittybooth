import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Cute KittyBooth cat-ear trash bin icon for deleting saved gallery records.
 */
export function DeleteRecordIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-4 w-4 shrink-0", className)}
      {...props}
    >
      <path
        d="M8.5 7.2L8.1 4.6C8 4 8.7 3.7 9.1 4.1L10.8 5.6H13.2L14.9 4.1C15.3 3.7 16 4 15.9 4.6L15.5 7.2"
        fill="currentColor"
        opacity="0.22"
      />
      <path
        d="M4.8 7.4H19.2M8.8 7.4L9.2 4.8C9.3 4.3 9.8 4 10.3 4H13.7C14.2 4 14.7 4.3 14.8 4.8L15.2 7.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 7.4L7.6 18.4C7.7 19.3 8.4 20 9.3 20H14.7C15.6 20 16.3 19.3 16.4 18.4L17.2 7.4"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 11.4V15.8M13.6 11.4V15.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
