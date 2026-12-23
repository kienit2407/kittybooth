import type { SVGProps } from "react";

/**
 * Tier-2 crisp rounded-stroke/dot 3-dot trigger for individual mobile shot slot action menus.
 */
export function MoreSlotActionsIcon({
  className = "h-4 w-4",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="6.25" cy="12" r="2.1" fill="currentColor" />
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      <circle cx="17.75" cy="12" r="2.1" fill="currentColor" />
    </svg>
  );
}
