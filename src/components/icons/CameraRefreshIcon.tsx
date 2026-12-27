import type { SVGProps } from "react";
export function CameraRefreshIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M19.7 8.5A8.1 8.1 0 1 0 20 15M19.7 4.3v4.2h-4.3" stroke="var(--kb-mint-deep)" strokeWidth="2.2" />
    <rect x="8" y="9.5" width="8.5" height="6.5" rx="1.8" fill="var(--kb-strawberry-soft)" stroke="var(--kb-strawberry-deep)" strokeWidth="1.5" />
    <path d="m9.7 9.5.7-1.5h3.7l.7 1.5" stroke="var(--kb-strawberry-deep)" strokeWidth="1.5" />
    <circle cx="12.2" cy="12.8" r="1.35" fill="var(--kb-strawberry-deep)" />
  </svg>;
}
