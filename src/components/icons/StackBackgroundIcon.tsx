import type { SVGProps } from "react";

/** Cat-eared paper swatches for the memory board background. */
export function StackBackgroundIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" {...props}>
    <rect x="4" y="5" width="14" height="16" rx="3" transform="rotate(-12 4 5)" fill="var(--kb-butter)" stroke="var(--kb-butter-deep)" strokeWidth="1.35" />
    <path d="m8.8 6.3-.6-3 3.4 2.2h4.3L19 3.4l-.2 3.5" fill="var(--kb-strawberry)" stroke="var(--kb-strawberry-deep)" strokeWidth="1.25" strokeLinejoin="round" />
    <rect x="7" y="6" width="14" height="14" rx="3" fill="var(--kb-strawberry-soft)" stroke="var(--kb-strawberry-deep)" strokeWidth="1.45" />
    <path d="M9 16.8 12.2 13l2.4 2.3 2.2-3 2.2 3.7v1.8c0 .4-.4.7-.9.7H9.9c-.5 0-.9-.3-.9-.7Z" fill="var(--kb-mint)" />
    <circle cx="16.9" cy="10.3" r="1.5" fill="var(--kb-butter-deep)" />
    <path d="M10.2 10.3h.1m2.2 0h.1" stroke="var(--kb-ink-deep)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}
