"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Whimsical pastel fairy-light garland hanging gently beneath the Desktop Studio header.
 * Even/odd bulbs twinkle out-of-phase (2.4s / -1.2s delay) for a calm breathing glow.
 */
export function FairyLightGarland({ className }: { className?: string }) {
  const bulbs = [
    { cx: 52, cy: 13, color: "var(--kb-strawberry)" },
    { cx: 148, cy: 17, color: "var(--kb-butter)" },
    { cx: 244, cy: 13, color: "var(--kb-mint)" },
    { cx: 340, cy: 17, color: "var(--kb-sky)" },
    { cx: 436, cy: 13, color: "var(--kb-peach)" },
    { cx: 532, cy: 17, color: "var(--kb-lavender)" },
    { cx: 628, cy: 13, color: "var(--kb-strawberry)" },
    { cx: 724, cy: 17, color: "var(--kb-butter)" },
    { cx: 820, cy: 13, color: "var(--kb-mint)" },
    { cx: 916, cy: 17, color: "var(--kb-sky)" },
    { cx: 1012, cy: 13, color: "var(--kb-peach)" },
    { cx: 1108, cy: 17, color: "var(--kb-strawberry)" },
    { cx: 1204, cy: 13, color: "var(--kb-butter)" },
    { cx: 1300, cy: 17, color: "var(--kb-mint)" },
    { cx: 1396, cy: 13, color: "var(--kb-lavender)" },
  ];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "desk-garland pointer-events-none relative h-6 w-full shrink-0 overflow-hidden select-none",
        className,
      )}
    >
      <svg
        viewBox="0 0 1440 28"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        <path
          d="M0 6 Q 96 20 192 8 T 384 8 T 576 8 T 768 8 T 960 8 T 1152 8 T 1344 8 T 1440 12"
          stroke="var(--kb-ink-line-strong)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        />
        {bulbs.map((b, i) => (
          <g key={i} className={i % 2 === 0 ? "kb-bulb-even" : "kb-bulb-odd"}>
            <circle cx={b.cx} cy={b.cy + 3} r="6.8" fill={b.color} opacity="0.2" />
            <rect
              x={b.cx - 1.5}
              y={b.cy - 2}
              width="3"
              height="3"
              rx="1"
              fill="var(--kb-ink-muted)"
              opacity="0.7"
            />
            <ellipse cx={b.cx} cy={b.cy + 3.5} rx="3.4" ry="4.2" fill={b.color} />
            <circle cx={b.cx - 1} cy={b.cy + 2.2} r="1" fill="var(--kb-surface-card)" opacity="0.85" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Gently bobbing clouds, twinkling 4-point sparkles & paw marks in outer desktop margins.
 */
export function StudioBackdropAccents() {
  return (
    <div
      aria-hidden="true"
      className="desk-backdrop-accents pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Top-left bobbing soft-blurred Nyan cloud + twinkling 4-point sparkle */}
      <svg
        className="kb-cloud-bob absolute top-24 left-4 h-24 w-40 opacity-70 blur-[2.5px]"
        style={{ "--bob-dur": "5.4s", "--bob-delay": "0s" } as CSSProperties}
        viewBox="0 0 180 88"
        fill="none"
      >
        <circle cx="50" cy="54" r="24" fill="#ffffff" />
        <circle cx="84" cy="38" r="30" fill="#ffffff" />
        <circle cx="118" cy="46" r="24" fill="#ffffff" />
        <ellipse cx="90" cy="60" rx="60" ry="16" fill="#ffffff" />
      </svg>
      <svg
        className="kb-sparkle-twinkle absolute top-24 left-36 h-6 w-6 opacity-80"
        style={{ "--sparkle-dur": "2.4s", "--sparkle-delay": "0s" } as CSSProperties}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
          fill="var(--kb-butter)"
        />
      </svg>

      {/* Bottom-left faint paw prints & twinkling dot cluster */}
      <svg
        className="absolute bottom-10 left-6 h-24 w-28 opacity-45"
        viewBox="0 0 120 110"
        fill="none"
      >
        <g transform="rotate(-18 40 55)" fill="var(--kb-peach)">
          <ellipse cx="42" cy="64" rx="12" ry="9" />
          <circle cx="30" cy="48" r="4.5" />
          <circle cx="42" cy="43" r="4.8" />
          <circle cx="54" cy="48" r="4.5" />
        </g>
        <circle
          className="kb-sparkle-twinkle"
          style={{ "--sparkle-dur": "2.6s", "--sparkle-delay": "0.8s" } as CSSProperties}
          cx="88"
          cy="84"
          r="4"
          fill="var(--kb-strawberry)"
        />
        <circle cx="98" cy="70" r="2.5" fill="var(--kb-butter)" opacity="0.8" />
      </svg>

      {/* Top-right bobbing soft-blurred Nyan cloud & twinkling sparkle */}
      <svg
        className="kb-cloud-bob absolute top-28 right-5 h-24 w-36 opacity-70 blur-[2.5px]"
        style={{ "--bob-dur": "6.6s", "--bob-delay": "1.2s" } as CSSProperties}
        viewBox="0 0 180 88"
        fill="none"
      >
        <circle cx="52" cy="54" r="22" fill="#ffffff" />
        <circle cx="88" cy="38" r="28" fill="#ffffff" />
        <circle cx="122" cy="48" r="22" fill="#ffffff" />
        <ellipse cx="90" cy="60" rx="58" ry="15" fill="#ffffff" />
      </svg>
      <svg
        className="kb-sparkle-twinkle absolute top-28 right-36 h-5 w-5 opacity-80"
        style={{ "--sparkle-dur": "2.2s", "--sparkle-delay": "0.6s" } as CSSProperties}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
          fill="var(--kb-strawberry)"
        />
      </svg>

      {/* Bottom-right soft paw & twinkling sparkle */}
      <svg
        className="absolute right-7 bottom-12 h-24 w-28 opacity-45"
        viewBox="0 0 120 110"
        fill="none"
      >
        <g transform="rotate(16 68 58)" fill="var(--kb-sky)">
          <ellipse cx="68" cy="64" rx="11" ry="8.5" />
          <circle cx="57" cy="49" r="4.2" />
          <circle cx="68" cy="44" r="4.5" />
          <circle cx="79" cy="49" r="4.2" />
        </g>
        <path
          className="kb-sparkle-twinkle"
          style={{ "--sparkle-dur": "2.8s", "--sparkle-delay": "1.4s" } as CSSProperties}
          d="M24 72l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"
          fill="var(--kb-mint)"
        />
      </svg>
    </div>
  );
}

/**
 * Wave-swaying cat-head bunting garland showing shot progress inside the right Photo Strip Tray.
 * Each flag sways ±4deg with a 0.25s phase stagger, matching NyanEnglish bunting rhythm.
 */
export function CatEarProgressGarland({
  total,
  filledSlots,
  activeSlot,
}: {
  total: number;
  filledSlots: ReadonlySet<number>;
  activeSlot: number;
}) {
  const count = Math.min(Math.max(total, 1), 8);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex w-full max-w-[248px] items-center justify-center gap-1.5 pt-1"
    >
      <span className="pointer-events-none absolute top-[11px] right-3 left-3 h-[1.5px] rounded-full bg-[var(--kb-ink-line-strong)]/60" />
      {Array.from({ length: count }, (_, i) => {
        const isFilled = filledSlots.has(i);
        const isActive = i === activeSlot;
        return (
          <span
            key={i}
            style={{ "--flag-delay": `${i * 0.25}s` } as CSSProperties}
            className={cn(
              "kb-flag-sway relative z-[1] flex size-7 items-center justify-center",
              isActive && "scale-110",
            )}
          >
            <svg viewBox="0 0 28 28" className="size-7" fill="none">
              <path
                d="M6.5 11.5 7.5 5.2a1.1 1.1 0 0 1 1.85-.62l4.15 3.82h1l4.15-3.82a1.1 1.1 0 0 1 1.85.62l1 6.3a9 9 0 0 1-15 0Z"
                fill={
                  isFilled
                    ? "var(--kb-strawberry)"
                    : isActive
                      ? "var(--kb-butter)"
                      : "var(--kb-surface-card)"
                }
                stroke={
                  isFilled
                    ? "var(--kb-strawberry-deep)"
                    : isActive
                      ? "var(--kb-butter-deep)"
                      : "var(--kb-ink-line-strong)"
                }
                strokeWidth="1.5"
              />
              <circle
                cx="14"
                cy="16.5"
                r="8.2"
                fill={
                  isFilled
                    ? "var(--kb-strawberry)"
                    : isActive
                      ? "var(--kb-butter)"
                      : "var(--kb-surface-card)"
                }
                stroke={
                  isFilled
                    ? "var(--kb-strawberry-deep)"
                    : isActive
                      ? "var(--kb-butter-deep)"
                      : "var(--kb-ink-line-strong)"
                }
                strokeWidth="1.5"
              />
            </svg>
            <span
              className={cn(
                "kb-tabular absolute top-[9px] text-[10px] leading-none font-black",
                isFilled
                  ? "text-[var(--kb-strawberry-fg)]"
                  : isActive
                    ? "text-[var(--kb-butter-fg)]"
                    : "text-[var(--kb-ink-soft)]",
              )}
            >
              {i + 1}
            </span>
          </span>
        );
      })}
    </div>
  );
}
