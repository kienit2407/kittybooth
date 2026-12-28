"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

import { useSyncExternalStore } from "react";

const PAW_COUNT = 12;
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const getReducedMotion = () => window.matchMedia(motionQuery).matches;
const getServerReducedMotion = () => false;

interface PawStepProps {
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function PawStep({ index, total, progress }: PawStepProps) {
  const isLeft = index % 2 === 0;
  // Each paw wakes up sequentially as scroll progresses down the page
  const start = (index / total) * 0.84;
  const peak = Math.min(0.98, start + 0.085);
  const trail = Math.min(1, peak + 0.22);

  const opacity = useTransform(progress, [start, peak, trail], [0, 0.62, 0.26]);
  const scale = useTransform(progress, [start, peak], [0.45, 1]);
  const y = useTransform(progress, [start, peak], [8, 0]);

  const fill =
    index % 3 === 0
      ? "var(--kb-peach-deep)"
      : index % 3 === 1
        ? "var(--kb-butter-deep)"
        : "var(--kb-strawberry)";

  return (
    <motion.div
      style={{ opacity, scale, y }}
      className={isLeft ? "-translate-x-2" : "translate-x-2"}
    >
      <svg
        viewBox="0 0 28 28"
        width="22"
        height="22"
        fill="none"
        style={{
          transform: isLeft ? "rotate(162deg)" : "rotate(196deg)",
        }}
      >
        {/* Main plush paw pad */}
        <path
          d="M14 13.4C10.5 13.4 8.2 16 8.2 18.8C8.2 21.1 10.2 22.4 12.2 21.8C13.2 21.5 14.8 21.5 15.8 21.8C17.8 22.4 19.8 21.1 19.8 18.8C19.8 16 17.5 13.4 14 13.4Z"
          fill={fill}
        />
        {/* 4 soft toe beans */}
        <ellipse cx="7.4" cy="12.2" rx="2.1" ry="2.7" transform="rotate(-18 7.4 12.2)" fill={fill} />
        <ellipse cx="11.6" cy="8.8" rx="2.1" ry="2.9" transform="rotate(-6 11.6 8.8)" fill={fill} />
        <ellipse cx="16.4" cy="8.8" rx="2.1" ry="2.9" transform="rotate(6 16.4 8.8)" fill={fill} />
        <ellipse cx="20.6" cy="12.2" rx="2.1" ry="2.7" transform="rotate(18 20.6 12.2)" fill={fill} />
      </svg>
    </motion.div>
  );
}

/**
 * NyanEnglish-inspired alternating cat paw-print trail walking softly down the right margin
 * as the user scrolls. Driven by GPU-composited `useScroll` + `useSpring` (zero React re-renders).
 */
export function ScrollPawTrail() {
  const prefersReduced = useSyncExternalStore(subscribe, getReducedMotion, getServerReducedMotion);
  return prefersReduced ? null : <AnimatedPawTrail />;
}

function AnimatedPawTrail() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  return (
    <div
      aria-hidden="true"
      data-kb-paw-trail
      className="pointer-events-none fixed inset-y-20 right-3 z-[8] hidden w-12 flex-col items-center justify-between select-none motion-reduce:!hidden md:flex lg:right-5"
    >
      {Array.from({ length: PAW_COUNT }, (_, idx) => (
        <PawStep
          key={idx}
          index={idx}
          total={PAW_COUNT}
          progress={smoothProgress}
        />
      ))}
    </div>
  );
}
