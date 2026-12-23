"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type CloudLayerVariant = "card" | "banner" | "sky";

interface DriftingCloudLayerProps {
  /** Layout density tuned for bento cards, slim banners, or wide sky bands. */
  variant?: CloudLayerVariant;
  /** Seconds for one full seamless horizontal drift cycle. */
  speed?: number;
  /** Optional negative delay (in seconds) to offset phase across sibling cards. */
  delay?: number;
  /** Drift right-to-left (default) or left-to-right (reverse) for layered parallax. */
  reverse?: boolean;
  /** Custom blur utility (defaults to Nyan soft gaussian blur). */
  blurClassName?: string;
  /** Custom opacity utility for the drifting cloud band. */
  opacityClassName?: string;
  /** Add subtle twinkling 4-point sparkles alongside the drifting clouds. */
  sparkles?: boolean;
  className?: string;
}

function SoftCloudPuff({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 88" fill="none">
      <circle cx="50" cy="52" r="24" fill="#ffffff" />
      <circle cx="86" cy="36" r="30" fill="#ffffff" />
      <circle cx="122" cy="46" r="24" fill="#ffffff" />
      <ellipse cx="90" cy="58" rx="60" ry="16" fill="#ffffff" />
    </svg>
  );
}

const CLOUD_LAYOUTS: Record<
  CloudLayerVariant,
  readonly { className: string }[]
> = {
  card: [
    { className: "absolute -top-3 left-[4%] h-20 w-44 opacity-85" },
    { className: "absolute top-[38%] left-[40%] h-16 w-36 opacity-65" },
    { className: "absolute -bottom-4 left-[70%] h-20 w-40 opacity-80" },
  ],
  banner: [
    { className: "absolute -top-1 left-[5%] h-12 w-28 opacity-85" },
    { className: "absolute top-3 left-[42%] h-10 w-24 opacity-65" },
    { className: "absolute -bottom-1 left-[74%] h-11 w-26 opacity-80" },
  ],
  sky: [
    { className: "absolute top-[10%] left-[4%] h-24 w-52 opacity-75" },
    { className: "absolute top-[28%] left-[34%] h-20 w-44 opacity-60" },
    { className: "absolute top-[14%] left-[64%] h-24 w-48 opacity-72" },
    { className: "absolute top-[42%] left-[84%] h-16 w-36 opacity-55" },
  ],
};

/**
 * Reusable GPU-composited seamless 200%-width drifting soft-blurred Nyan cloud layer.
 * Respects `prefers-reduced-motion: reduce` automatically via globals.css.
 */
export function DriftingCloudLayer({
  variant = "card",
  speed,
  delay = 0,
  reverse = false,
  blurClassName,
  opacityClassName,
  sparkles = false,
  className,
}: DriftingCloudLayerProps) {
  const defaultSpeed = variant === "banner" ? 24 : variant === "sky" ? 44 : 30;
  const resolvedSpeed = speed ?? defaultSpeed;
  const resolvedBlur =
    blurClassName ?? (variant === "banner" ? "blur-[2.5px]" : "blur-[3.5px]");
  const resolvedOpacity =
    opacityClassName ?? (variant === "sky" ? "opacity-80" : "opacity-60");
  const clouds = CLOUD_LAYOUTS[variant];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className,
      )}
    >
      <div
        style={
          {
            "--cloud-dur": `${resolvedSpeed}s`,
            "--cloud-delay": `${delay}s`,
          } as CSSProperties
        }
        className={cn(
          reverse ? "kb-cloud-band-card-rev" : "kb-cloud-band-card",
          "flex h-full w-[200%]",
          resolvedBlur,
          resolvedOpacity,
        )}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="relative h-full w-1/2 shrink-0">
            {clouds.map((cloud, idx) => (
              <SoftCloudPuff key={idx} className={cloud.className} />
            ))}
          </div>
        ))}
      </div>

      {sparkles && (
        <>
          <svg
            style={
              {
                "--sparkle-dur": "2.4s",
                "--sparkle-delay": `${(delay % 2) * 0.4}s`,
              } as CSSProperties
            }
            className="kb-sparkle-twinkle absolute top-4 right-6 h-4.5 w-4.5 opacity-85"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
              fill="var(--kb-surface-card)"
            />
          </svg>
          <svg
            style={
              {
                "--sparkle-dur": "3.1s",
                "--sparkle-delay": "-1.1s",
              } as CSSProperties
            }
            className="kb-sparkle-twinkle absolute bottom-4 left-6 h-3.5 w-3.5 opacity-75"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
              fill="var(--kb-surface-card)"
            />
          </svg>
        </>
      )}
    </div>
  );
}
