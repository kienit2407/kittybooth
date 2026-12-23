import type { SVGProps } from "react";

/**
 * Tier 2 — Crisp 2.2px rounded-stroke git branch & commit icon.
 * Dedicated function: Git branch and commit SHA badges inside update changelog.
 */
export function GitBranchBadgeIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="7" cy="6" r="2.5" />
      <circle cx="7" cy="18" r="2.5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M7 8.5v7" />
      <path d="M17 11.5c0 3.2-2.6 4.8-7.5 5.2" />
    </svg>
  );
}
