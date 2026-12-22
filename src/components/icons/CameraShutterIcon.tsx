import type { SVGProps } from "react";

export function CameraShutterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 9q0-2 2-2h2l2-3h6l2 3h2q2 0 2 2v9q0 2-2 2H5q-2 0-2-2Z"/>
      <circle cx="12" cy="13" r="3.6"/>
    </svg>
  );
}
