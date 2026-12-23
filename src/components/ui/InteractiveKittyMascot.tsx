"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { KittyMascot, type MascotExpression } from "./KittyMascot";

const DEFAULT_THOUGHTS = [
  "Vui quáaa~ ♡",
  "Sướng quá đi mất~",
  "Chụp photobooth đuyy~~~",
  "Xoa đầu nữa đi màa~",
  "Meow~ tạo dáng đi nàooo!",
  "Hôm nay xinh xỉu luôn á~",
] as const;

interface InteractiveKittyMascotProps {
  expression?: MascotExpression;
  size?: number;
  className?: string;
  wrapperClassName?: string;
  thoughts?: readonly string[];
  bubbleOffsetClassName?: string;
  label?: string;
}

/**
 * Interactive "nhõng nhẽo" Nyan-style KittyMascot:
 * Hovering (desktop) or tapping/petting (mobile/desktop) switches Kitty into a melting
 * rosy purring expression, wiggles softly, and pops a tilted Nyan speech bubble cycling
 * playful Vietnamese thoughts.
 */
export function InteractiveKittyMascot({
  expression = "camera",
  size = 172,
  className,
  wrapperClassName,
  thoughts = DEFAULT_THOUGHTS,
  bubbleOffsetClassName = "-top-12 sm:-top-14",
  label = "Xoa đầu mèo KittyBooth",
}: InteractiveKittyMascotProps) {
  const [petted, setPetted] = useState(false);
  const [thoughtIndex, setThoughtIndex] = useState(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const cycleThought = () => {
    setThoughtIndex((prev) => (prev + 1) % Math.max(1, thoughts.length));
  };

  const handleMouseEnter = () => {
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    if (!petted) {
      cycleThought();
    }
    setPetted(true);
  };

  const handleMouseLeave = () => {
    setPetted(false);
  };

  const handleTapPet = () => {
    cycleThought();
    setPetted(true);
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapTimerRef.current = window.setTimeout(() => {
      setPetted(false);
      tapTimerRef.current = null;
    }, 2400);
  };

  const activeThought = thoughts[thoughtIndex % thoughts.length] ?? DEFAULT_THOUGHTS[0];

  return (
    <button
      type="button"
      aria-label={label}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      onClick={handleTapPet}
      className={cn(
        "group relative inline-flex cursor-pointer flex-col items-center border-0 bg-transparent p-0 focus-visible:outline-none",
        wrapperClassName,
      )}
    >
      <AnimatePresence mode="wait">
        {petted && (
          <motion.span
            key={activeThought}
            initial={{ opacity: 0, y: 10, scale: 0.86, rotate: -6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -3 }}
            exit={{ opacity: 0, y: 6, scale: 0.9, rotate: -4 }}
            transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
            className={cn(
              "pointer-events-none absolute left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-[var(--kb-radius-pill)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 py-1.5 font-[family-name:var(--font-display)] text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_14px_28px_-14px_rgba(47,38,35,0.34),0_3px_0_var(--kb-ink-line)] sm:px-5 sm:py-2 sm:text-sm",
              bubbleOffsetClassName,
            )}
          >
            {activeThought}
            {/* Cute Nyan bubble pointer triangle */}
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[2px] border-r-2 border-b-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]"
            />
          </motion.span>
        )}
      </AnimatePresence>

      <motion.span
        animate={
          petted
            ? { scale: [1, 1.07, 1.04], rotate: [0, -3, 2.5, -1.5, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
        className="inline-flex"
      >
        <KittyMascot
          expression={expression}
          purring={petted}
          size={size}
          className={className}
          label={label}
        />
      </motion.span>
    </button>
  );
}
