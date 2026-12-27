import type { SVGProps } from "react";

/** Small dimensional red thumbtack, with its needle at the photo's physical pin point. */
export function StackPushpinArtwork(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" {...props}>
    <path d="M12.15 15.7 12 23l1.75-1.9.7-5.4Z" fill="var(--kb-ink-soft)" />
    <path d="M12.4 16.5 12 22l.9-1.1.55-4.4Z" fill="var(--kb-surface-card)" opacity=".75" />
    <path d="M6.3 12.6c0-1.8 2.6-3 5.7-3s5.7 1.2 5.7 3v2.1c0 1.9-2.6 3.3-5.7 3.3s-5.7-1.4-5.7-3.3Z" fill="var(--kb-danger-edge)" />
    <ellipse cx="12" cy="12.8" rx="5.7" ry="3.1" fill="var(--kb-danger)" />
    <path d="M9.6 4.9h4.8v7.2c0 .9-1.1 1.6-2.4 1.6s-2.4-.7-2.4-1.6Z" fill="var(--kb-strawberry-deep)" />
    <path d="M10 5h1.5v7.2c-.6 0-1.2-.3-1.5-.6Z" fill="var(--kb-strawberry)" />
    <path d="M5.1 4.4C5.1 2.5 8.2 1 12 1s6.9 1.5 6.9 3.4v1.9c0 2-3.1 3.5-6.9 3.5S5.1 8.3 5.1 6.3Z" fill="var(--kb-danger-edge)" />
    <ellipse cx="12" cy="4.4" rx="6.9" ry="3.4" fill="var(--kb-strawberry)" />
    <path d="M7.1 4.2c.7-1.1 2.4-1.7 4.3-1.7" stroke="var(--kb-strawberry-soft)" strokeWidth="1.3" strokeLinecap="round" />
  </svg>;
}
