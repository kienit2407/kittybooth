"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface ScrollRevealSectionProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Silky Nyan-style scroll entrance animation for Landing sections.
 * GPU-composited opacity + translateY only, automatically instant under prefers-reduced-motion.
 */
export function ScrollRevealSection({
  children,
  delay = 0,
  className,
}: ScrollRevealSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      data-kb-scroll-reveal
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReduced ? 0 : 0.56,
        delay: prefersReduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
