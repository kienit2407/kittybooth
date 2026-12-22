import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function AdminCategoriesTabIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("ni-icon h-6 w-6", className)}
      {...props}
    >
      <g className="ni-ears">
        <path
          d="M5.5 7.4L5 4.2C4.9 3.6 5.6 3.3 6.1 3.7L8.6 5.8Z"
          fill="var(--ni-main)"
        />
        <path
          d="M12.5 7.4L13 4.2C13.1 3.6 12.4 3.3 11.9 3.7L9.4 5.8Z"
          fill="var(--ni-main)"
        />
      </g>
      <path
        d="M3.5 8.5C3.5 7.1 4.6 6 6 6H10.8L12.4 7.8H18C19.4 7.8 20.5 8.9 20.5 10.3V17.8C20.5 19.2 19.4 20.3 18 20.3H6C4.6 20.3 3.5 19.2 3.5 17.8V8.5Z"
        fill="var(--ni-main)"
      />
      <rect x="6.5" y="11" width="11" height="2.2" rx="1.1" fill="var(--ni-cut)" />
      <rect x="6.5" y="14.8" width="7.2" height="2.2" rx="1.1" fill="var(--ni-soft)" />
    </svg>
  );
}
