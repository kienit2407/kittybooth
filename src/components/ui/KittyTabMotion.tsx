"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Scope the shared active indicator to each strip, even when multiple strips coexist.
export function KittyTabMotionGroup({ children }: { children: ReactNode }) {
  const id = useId();
  return <LayoutGroup id={id}>{children}</LayoutGroup>;
}

export function KittyTabIndicator({ className }: { className: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      data-kb-tab-indicator=""
      initial={false}
      layoutId={reduce ? undefined : "kitty-tab-active"}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={cn("pointer-events-none absolute z-0", className)}
    />
  );
}

// Only controls fade; the camera / editor preview and the scroll container stay put.
export function KittyTabContentFade({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0.72 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
