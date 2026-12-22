import type { SVGProps } from "react";

export function BoothSettingsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 7h3m6 0h9M3 17h9m6 0h3"/>
      <circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
    </svg>
  );
}
