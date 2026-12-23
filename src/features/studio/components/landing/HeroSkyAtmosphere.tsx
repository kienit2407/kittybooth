import type { CSSProperties } from "react";

interface DriftingCloudSpec {
  readonly top: string;
  readonly width: number;
  readonly opacity: number;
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
}

const CLOUD_PATH =
  "M16 48H104C112.5 48 118 42.6 118 35.5C118 29.2 113.4 24.2 107.2 23.4C106.4 13.8 98.4 6.5 88.6 6.5C82.4 6.5 76.9 9.5 73.5 14.2C70 8.2 63.6 4 56.2 4C44.8 4 35.6 13.1 35.5 24.4C33.8 23.8 32 23.5 30 23.5C21.2 23.5 14 30.3 14 38.8C14 43.8 14.8 48 16 48Z";

/**
 * Clouds kept strictly below the Hero headline & subtitle band (top >= 58%)
 * so no drifting cloud ever crosses behind "cùng Kitty." on Desktop or Mobile.
 */
const LOWER_SKY_CLOUDS: readonly DriftingCloudSpec[] = [
  { top: "59%", width: 122, opacity: 0.56, dur: "48s", delay: "-10s", mobileVisible: true },
  { top: "66%", width: 96, opacity: 0.48, dur: "40s", delay: "-26s", mobileVisible: true },
  { top: "73%", width: 142, opacity: 0.52, dur: "54s", delay: "-41s", mobileVisible: false },
  { top: "80%", width: 108, opacity: 0.44, dur: "44s", delay: "-18s", mobileVisible: true },
];

/**
 * Outer-flank accent clouds on Desktop only (pinned far left/right outside the
 * centered headline column) so the sky stays atmospheric with crisp title contrast.
 */
const DESKTOP_FLANK_CLOUDS: readonly FlankCloudSpec[] = [
  { top: "9%", side: "left", offset: "4%", width: 108, opacity: 0.52 },
  { top: "13%", side: "right", offset: "5%", width: 126, opacity: 0.54 },
  { top: "38%", side: "left", offset: "3%", width: 92, opacity: 0.44 },
  { top: "40%", side: "right", offset: "4%", width: 104, opacity: 0.46 },
];

const PETALS = [
  { left: "8%", dur: "14s", delay: "-2s", color: "var(--kb-peach)", mobile: true },
  { left: "19%", dur: "16s", delay: "-9s", color: "var(--kb-butter)", mobile: false },
  { left: "81%", dur: "15s", delay: "-5s", color: "var(--kb-peach)", mobile: false },
  { left: "91%", dur: "13.5s", delay: "-11s", color: "var(--kb-butter)", mobile: true },
] as const;

/**
 * Pure-CSS GPU-accelerated drifting flat-bottom cartoon clouds + gentle falling petals.
 * Automatically stops under `prefers-reduced-motion: reduce`.
 */
export function HeroSkyAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {DESKTOP_FLANK_CLOUDS.map((cloud, idx) => (
        <svg
          key={`flank-${idx}`}
          viewBox="0 0 120 52"
          width={cloud.width}
          height={Math.round((cloud.width * 52) / 120)}
          style={{
            top: cloud.top,
            [cloud.side]: cloud.offset,
            opacity: cloud.opacity,
          }}
          className="kb-mascot-bob absolute hidden md:block"
        >
          <path d={CLOUD_PATH} fill="var(--kb-surface-card)" />
        </svg>
      ))}

      {LOWER_SKY_CLOUDS.map((cloud, idx) => (
        <svg
          key={`drift-${idx}`}
          viewBox="0 0 120 52"
          width={cloud.width}
          height={Math.round((cloud.width * 52) / 120)}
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
              ? "kb-cloud-glide absolute left-0"
              : "kb-cloud-glide absolute left-0 hidden md:block"
          }
        >
          <path d={CLOUD_PATH} fill="var(--kb-surface-card)" />
        </svg>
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
