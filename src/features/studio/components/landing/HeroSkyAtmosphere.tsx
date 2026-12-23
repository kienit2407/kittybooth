import type { CSSProperties } from "react";

interface DriftingCloudSpec {
  readonly top: string;
  readonly width: number;
  readonly opacity: number;
  readonly blurClass: string;
  readonly dur: string;
  readonly delay: string;
  readonly mobileVisible: boolean;
}

interface FlankCloudSpec {
  readonly top: string;
  readonly side: "left" | "right";
  readonly offset: string;
  readonly width: number;
  readonly opacity: number;
  readonly blurClass: string;
  readonly bobDur: string;
  readonly bobDelay: string;
}

/**
 * Soft plush multi-puff cloud SVG (overlapping round puffs with vertical sunlit-to-mist gradient)
 * inspired by NyanEnglish's dreamy blurred sky clouds — zero stiff flat cut-out edges.
 */
function SoftFluffyCloud({
  width,
  className,
  style,
}: {
  width: number;
  className?: string;
  style?: CSSProperties;
}) {
  const height = Math.round((width * 88) / 180);
  return (
    <svg
      viewBox="0 0 180 88"
      width={width}
      height={height}
      style={style}
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient id="kb-soft-cloud-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="68%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#dff4ff" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {/* Back dreamy puff halo */}
      <ellipse cx="90" cy="54" rx="72" ry="22" fill="#ffffff" opacity="0.52" />
      {/* Fluffy overlapping circular cloud puffs */}
      <circle cx="48" cy="52" r="24" fill="url(#kb-soft-cloud-grad)" />
      <circle cx="78" cy="38" r="30" fill="url(#kb-soft-cloud-grad)" />
      <circle cx="112" cy="42" r="26" fill="url(#kb-soft-cloud-grad)" />
      <circle cx="136" cy="54" r="20" fill="url(#kb-soft-cloud-grad)" />
      <ellipse cx="92" cy="58" rx="64" ry="18" fill="url(#kb-soft-cloud-grad)" />
    </svg>
  );
}

/**
 * Dreamy layered drifting clouds kept below the headline band so title contrast stays crisp.
 */
const LOWER_SKY_CLOUDS: readonly DriftingCloudSpec[] = [
  { top: "54%", width: 170, opacity: 0.62, blurClass: "blur-[3.5px]", dur: "52s", delay: "-10s", mobileVisible: true },
  { top: "63%", width: 136, opacity: 0.52, blurClass: "blur-[5px]", dur: "42s", delay: "-26s", mobileVisible: true },
  { top: "71%", width: 204, opacity: 0.58, blurClass: "blur-[2.5px]", dur: "58s", delay: "-41s", mobileVisible: false },
  { top: "78%", width: 154, opacity: 0.48, blurClass: "blur-[4px]", dur: "46s", delay: "-18s", mobileVisible: true },
];

/**
 * Outer-flank dreamy blurred clouds on Desktop (layered near & far blur depths).
 */
const DESKTOP_FLANK_CLOUDS: readonly FlankCloudSpec[] = [
  { top: "7%", side: "left", offset: "2%", width: 176, opacity: 0.64, blurClass: "blur-[3px]", bobDur: "6.4s", bobDelay: "0s" },
  { top: "11%", side: "right", offset: "3%", width: 196, opacity: 0.66, blurClass: "blur-[2.5px]", bobDur: "7.8s", bobDelay: "-2.1s" },
  { top: "33%", side: "left", offset: "5%", width: 144, opacity: 0.5, blurClass: "blur-[5px]", bobDur: "5.8s", bobDelay: "-3.4s" },
  { top: "37%", side: "right", offset: "4%", width: 158, opacity: 0.54, blurClass: "blur-[4px]", bobDur: "7.1s", bobDelay: "-1.2s" },
];

const SKY_SPARKLES = [
  { top: "16%", left: "14%", size: 18, dur: "2.4s", delay: "0s", mobile: true },
  { top: "22%", left: "84%", size: 20, dur: "2.9s", delay: "-1.1s", mobile: true },
  { top: "44%", left: "11%", size: 15, dur: "3.2s", delay: "-0.7s", mobile: false },
  { top: "46%", left: "87%", size: 16, dur: "2.6s", delay: "-1.8s", mobile: false },
] as const;

const PETALS = [
  { left: "9%", dur: "14s", delay: "-2s", color: "var(--kb-peach)", mobile: true },
  { left: "21%", dur: "16s", delay: "-9s", color: "var(--kb-butter)", mobile: false },
  { left: "79%", dur: "15s", delay: "-5s", color: "var(--kb-peach)", mobile: false },
  { left: "90%", dur: "13.5s", delay: "-11s", color: "var(--kb-butter)", mobile: true },
] as const;

/**
 * Pure-CSS GPU-accelerated dreamy soft-blurred Nyan-style clouds + gentle twinkling stars & petals.
 * Automatically stops under `prefers-reduced-motion: reduce`.
 */
export function HeroSkyAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle sunlit soft sky bloom behind hero */}
      <div
        className="absolute -top-20 left-1/2 h-80 w-[min(780px,95vw)] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, #ffffff 0%, rgba(255,254,250,0.2) 60%, transparent 100%)",
        }}
      />

      {DESKTOP_FLANK_CLOUDS.map((cloud, idx) => (
        <SoftFluffyCloud
          key={`flank-${idx}`}
          width={cloud.width}
          style={
            {
              top: cloud.top,
              [cloud.side]: cloud.offset,
              opacity: cloud.opacity,
              "--bob-dur": cloud.bobDur,
              "--bob-delay": cloud.bobDelay,
            } as CSSProperties
          }
          className={`kb-cloud-bob absolute hidden md:block ${cloud.blurClass}`}
        />
      ))}

      {SKY_SPARKLES.map((star, idx) => (
        <svg
          key={`star-${idx}`}
          width={star.size}
          height={star.size}
          viewBox="0 0 24 24"
          fill="none"
          style={
            {
              top: star.top,
              left: star.left,
              "--sparkle-dur": star.dur,
              "--sparkle-delay": star.delay,
            } as CSSProperties
          }
          className={
            star.mobile
              ? "kb-sparkle-twinkle absolute opacity-85"
              : "kb-sparkle-twinkle absolute hidden opacity-85 md:block"
          }
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
            fill="#ffffff"
          />
        </svg>
      ))}

      {LOWER_SKY_CLOUDS.map((cloud, idx) => (
        <SoftFluffyCloud
          key={`drift-${idx}`}
          width={cloud.width}
          style={
            {
              top: cloud.top,
              opacity: cloud.opacity,
              "--cloud-dur": cloud.dur,
              "--cloud-delay": cloud.delay,
            } as CSSProperties
          }
          className={
            cloud.mobileVisible
              ? `kb-cloud-glide absolute left-0 ${cloud.blurClass}`
              : `kb-cloud-glide absolute left-0 hidden md:block ${cloud.blurClass}`
          }
        />
      ))}

      {PETALS.map((petal, idx) => (
        <span
          key={`petal-${idx}`}
          style={
            {
              left: petal.left,
              backgroundColor: petal.color,
              "--petal-dur": petal.dur,
              "--petal-delay": petal.delay,
            } as CSSProperties
          }
          className={
            petal.mobile
              ? "kb-petal-drift absolute top-0 h-2.5 w-3.5 rounded-[65%_35%_70%_30%/55%_45%_55%_45%]"
              : "kb-petal-drift absolute top-0 hidden h-2.5 w-3.5 rounded-[65%_35%_70%_30%/55%_45%_55%_45%] md:block"
          }
        />
      ))}
    </div>
  );
}
