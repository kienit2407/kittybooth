"use client";

import { motion, useReducedMotion } from "motion/react";

const SPARKS = [
  { x: -150, y: -30, c: "var(--kb-strawberry)", s: 14, d: 0 },
  { x: 150, y: -50, c: "var(--kb-butter-deep)", s: 16, d: 0.05 },
  { x: -120, y: 90, c: "var(--kb-sky)", s: 10, d: 0.1 },
  { x: 130, y: 110, c: "var(--kb-mint)", s: 12, d: 0.08 },
  { x: -80, y: -110, c: "var(--kb-butter-deep)", s: 12, d: 0.15 },
  { x: 90, y: -120, c: "var(--kb-strawberry)", s: 10, d: 0.12 },
  { x: -165, y: 30, c: "var(--kb-mint)", s: 9, d: 0.2 },
  { x: 165, y: 20, c: "var(--kb-sky)", s: 9, d: 0.18 },
  { x: -40, y: 150, c: "var(--kb-strawberry)", s: 9, d: 0.22 },
  { x: 50, y: 160, c: "var(--kb-butter-deep)", s: 11, d: 0.25 },
] as const;

const STAR = "M12 2l2.6 6.4 6.9.6-5.2 4.6 1.6 6.8L12 16.8 6.1 20.4l1.6-6.8L2.5 9l6.9-.6L12 2z";

/** Short pastel star burst around the photo strip. Hidden for reduced motion. */
export function PrintCelebration({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  if (!active || reduce) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="print-celebration"
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
    >
      {SPARKS.map((p, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          width={p.s * 1.6}
          height={p.s * 1.6}
          className="absolute"
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.2, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            opacity: [0, 1, 1, 0],
            scale: [0.2, 1.1, 1, 0.6],
            rotate: i % 2 ? 140 : -140,
          }}
          transition={{ duration: 1.5, delay: p.d, ease: "easeOut" }}
        >
          <path d={STAR} fill={p.c} />
        </motion.svg>
      ))}
    </div>
  );
}
