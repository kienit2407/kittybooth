import type { SVGProps } from "react";

export function CameraSourceIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="3" y="4" width="13" height="10" rx="2.5" />
    <circle cx="9.5" cy="9" r="2.4" />
    <path d="M16 7.5l4-2v7l-4-2M7 14v3.5h10M14 21l3.5-3.5L14 14M3.5 21h6" />
  </svg>;
}
