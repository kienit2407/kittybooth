import type { CSSProperties } from "react";

interface CloudSpec {
  top: string;
  width: number;
  opacity: number;
  dur: string;
  delay: string;
}

const CLOUDS: readonly CloudSpec[] = [
  { top: "7%", width: 112, opacity: 0.85, dur: "44s", delay: "-6s" },
  { top: "14%", width: 148, opacity: 0.92, dur: "52s", delay: "-34s" },
  { top: "22%", width: 88, opacity: 0.78, dur: "36s", delay: "-14s" },
  { top: "28%", width: 132, opacity: 0.88, dur: "48s", delay: "-26s" },
  { top: "36%", width: 72, opacity: 0.65, dur: "32s", delay: "-4s" },
  { top: "44%", width: 156, opacity: 0.9, dur: "58s", delay: "-46s" },
  { top: "52%", width: 96, opacity: 0.72, dur: "40s", delay: "-19s" },
  { top: "60%", width: 118, opacity: 0.8, dur: "46s", delay: "-39s" },
  { top: "68%", width: 80, opacity: 0.62, dur: "34s", delay: "-10s" },
  { top: "18%", width: 104, opacity: 0.76, dur: "42s", delay: "-28s" },
];

const PETALS = [
  { left: "10%", dur: "13s", delay: "-2s", color: "var(--kb-peach)" },
  { left: "24%", dur: "16s", delay: "-9s", color: "var(--kb-butter)" },
  { left: "39%", dur: "14s", delay: "-5s", color: "var(--kb-peach)" },
  { left: "54%", dur: "17s", delay: "-12s", color: "var(--kb-butter)" },
  { left: "68%", dur: "15s", delay: "-3s", color: "var(--kb-peach)" },
  { left: "82%", dur: "13.5s", delay: "-8s", color: "var(--kb-butter)" },
  { left: "92%", dur: "16.5s", delay: "-11s", color: "var(--kb-strawberry-soft)" },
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
      {CLOUDS.map((cloud, idx) => (
        <svg
          key={idx}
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
          className="kb-cloud-glide absolute left-0"
        >
          <path
            d="M16 48H104C112.5 48 118 42.6 118 35.5C118 29.2 113.4 24.2 107.2 23.4C106.4 13.8 98.4 6.5 88.6 6.5C82.4 6.5 76.9 9.5 73.5 14.2C70 8.2 63.6 4 56.2 4C44.8 4 35.6 13.1 35.5 24.4C33.8 23.8 32 23.5 30 23.5C21.2 23.5 14 30.3 14 38.8C14 43.8 14.8 48 16 48Z"
            fill="var(--kb-surface-card)"
          />
        </svg>
      ))}

      {PETALS.map((petal, idx) => (
        <span
          key={idx}
          style={
            {
              left: petal.left,
              backgroundColor: petal.color,
              "--petal-dur": petal.dur,
              "--petal-delay": petal.delay,
            } as CSSProperties
          }
          className="kb-petal-drift absolute top-0 h-2.5 w-3.5 rounded-[65%_35%_70%_30%/55%_45%_55%_45%]"
        />
      ))}
    </div>
  );
}
