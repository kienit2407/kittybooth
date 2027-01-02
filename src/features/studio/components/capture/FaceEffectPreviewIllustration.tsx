"use client";

import type { FaceWarpParams } from "../../core/face-ar-types";

interface FaceEffectPreviewIllustrationProps {
  slug: string | null;
  params?: FaceWarpParams | null;
  className?: string;
}

export function FaceEffectPreviewIllustration({
  slug,
  params,
  className = "h-12 w-12",
}: FaceEffectPreviewIllustrationProps) {
  if (slug === null) {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
        <circle cx="32" cy="34" r="21" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
        <path d="M13 26C16 15 24 11 32 11C40 11 48 15 51 26C45 21 38 19 32 19C26 19 19 21 13 26Z" fill="var(--kb-ink-deep)" />
        <circle cx="24" cy="34" r="2.3" fill="var(--kb-ink-deep)" />
        <circle cx="40" cy="34" r="2.3" fill="var(--kb-ink-deep)" />
        <ellipse cx="19" cy="39" rx="3.4" ry="2" fill="var(--kb-strawberry-soft)" />
        <ellipse cx="45" cy="39" rx="3.4" ry="2" fill="var(--kb-strawberry-soft)" />
        <path d="M27.5 41.5C29.5 44 34.5 44 36.5 41.5" stroke="var(--kb-ink-deep)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  switch (slug) {
    case "big-mouth":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="33" r="21" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M13 25C16 15 24 11 32 11C40 11 48 15 51 25C44 20 20 20 13 25Z" fill="var(--kb-ink-deep)" />
          <circle cx="23.5" cy="28" r="2.3" fill="var(--kb-ink-deep)" />
          <circle cx="40.5" cy="28" r="2.3" fill="var(--kb-ink-deep)" />
          <path
            d="M17 35.5C21 33 43 33 47 35.5C47.5 46.5 41 52.5 32 52.5C23 52.5 16.5 46.5 17 35.5Z"
            fill="var(--kb-strawberry)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M21 36.5H43V39.5C43 40.6 42.1 41.5 41 41.5H23C21.9 41.5 21 40.6 21 39.5V36.5Z" fill="var(--kb-surface-card)" />
          <ellipse cx="32" cy="48" rx="8" ry="3.2" fill="var(--kb-strawberry-soft)" />
        </svg>
      );

    case "tiny-face":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="34" r="22.5" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M11 26C14 14 23 10 32 10C41 10 50 14 53 26C45 19 19 19 11 26Z" fill="var(--kb-ink-deep)" />
          <circle cx="28.6" cy="33.5" r="1.45" fill="var(--kb-ink-deep)" />
          <circle cx="35.4" cy="33.5" r="1.45" fill="var(--kb-ink-deep)" />
          <ellipse cx="26.2" cy="36.2" rx="1.8" ry="1.1" fill="var(--kb-strawberry-soft)" />
          <ellipse cx="37.8" cy="36.2" rx="1.8" ry="1.1" fill="var(--kb-strawberry-soft)" />
          <path d="M30 37.8C31 39.2 33 39.2 34 37.8" stroke="var(--kb-ink-deep)" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "wavy-face":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M28 12C39 11 49 16 52 25C54 31 46 35 49 42C51 48 43 55 31 55C20 55 12 49 14 41C16 34 10 29 13 22C16 15 21 13 28 12Z"
            fill="var(--kb-peach-soft)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="23" cy="29" r="2.4" fill="var(--kb-ink-deep)" />
          <circle cx="40" cy="33" r="2.4" fill="var(--kb-ink-deep)" />
          <path
            d="M22 43C25.5 39.5 29 45.5 33 42C36.5 39 40 44.5 43.5 41.5"
            stroke="var(--kb-strawberry-deep)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M7 22C9 25 7 28 9 31M55 24C57 27 55 30 57 33" stroke="var(--kb-butter-deep)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "fisheye-05x":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="33" r="24" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M12 22C17 12 25 9 32 9C39 9 47 12 52 22C43 16 21 16 12 22Z" fill="var(--kb-ink-deep)" />
          <ellipse cx="20" cy="27" rx="3.4" ry="2.4" transform="rotate(-14 20 27)" fill="var(--kb-ink-deep)" />
          <ellipse cx="44" cy="27" rx="3.4" ry="2.4" transform="rotate(14 44 27)" fill="var(--kb-ink-deep)" />
          <ellipse cx="32" cy="36" rx="9.5" ry="8.2" fill="var(--kb-strawberry-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.2" />
          <circle cx="29" cy="38.5" r="1.3" fill="var(--kb-ink-deep)" />
          <circle cx="35" cy="38.5" r="1.3" fill="var(--kb-ink-deep)" />
          <path d="M25 48.5C29 51 35 51 39 48.5" stroke="var(--kb-ink-deep)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "long-face":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="17" y="6" width="30" height="52" rx="15" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M17.5 20C19 10 25 6 32 6C39 6 45 10 46.5 20C41 15 23 15 17.5 20Z" fill="var(--kb-ink-deep)" />
          <circle cx="25.5" cy="26" r="2.2" fill="var(--kb-ink-deep)" />
          <circle cx="38.5" cy="26" r="2.2" fill="var(--kb-ink-deep)" />
          <path d="M32 30V38" stroke="var(--kb-ink-soft)" strokeWidth="2" strokeLinecap="round" />
          <path d="M26.5 46C29 48.5 35 48.5 37.5 46" stroke="var(--kb-ink-deep)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "squish-face":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="20" width="52" height="29" rx="14.5" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M10 28C15 21 23 20 32 20C41 20 49 21 54 28C44 24 20 24 10 28Z" fill="var(--kb-ink-deep)" />
          <ellipse cx="22" cy="34" rx="3.4" ry="1.8" fill="var(--kb-ink-deep)" />
          <ellipse cx="42" cy="34" rx="3.4" ry="1.8" fill="var(--kb-ink-deep)" />
          <ellipse cx="14.5" cy="38.5" rx="4" ry="2.2" fill="var(--kb-strawberry-soft)" />
          <ellipse cx="49.5" cy="38.5" rx="4" ry="2.2" fill="var(--kb-strawberry-soft)" />
          <path d="M26 41.5C29 43.2 35 43.2 38 41.5" stroke="var(--kb-ink-deep)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "chibi-eyes":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="34" r="21" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M13 25C16 14 24 11 32 11C40 11 48 14 51 25C44 20 20 20 13 25Z" fill="var(--kb-ink-deep)" />
          <circle cx="22.5" cy="34" r="6.8" fill="var(--kb-ink-deep)" />
          <circle cx="41.5" cy="34" r="6.8" fill="var(--kb-ink-deep)" />
          <circle cx="20.2" cy="31.5" r="2.4" fill="var(--kb-surface-card)" />
          <circle cx="24.8" cy="36.2" r="1.2" fill="var(--kb-surface-card)" />
          <circle cx="39.2" cy="31.5" r="2.4" fill="var(--kb-surface-card)" />
          <circle cx="43.8" cy="36.2" r="1.2" fill="var(--kb-surface-card)" />
          <path d="M29.5 44.5C31 46.2 33 46.2 34.5 44.5" stroke="var(--kb-strawberry-deep)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "chubby-cheeks":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M32 13C43 13 49 20 50 29C56 32 58 41 53 48C49 54 40 55 32 55C24 55 15 54 11 48C6 41 8 32 14 29C15 20 21 13 32 13Z"
            fill="var(--kb-peach-soft)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2.4"
          />
          <circle cx="17.5" cy="41" r="6.5" fill="var(--kb-strawberry-soft)" />
          <circle cx="46.5" cy="41" r="6.5" fill="var(--kb-strawberry-soft)" />
          <circle cx="24.5" cy="31" r="2.5" fill="var(--kb-ink-deep)" />
          <circle cx="39.5" cy="31" r="2.5" fill="var(--kb-ink-deep)" />
          <path d="M29 41.5C30.5 43.2 33.5 43.2 35 41.5" stroke="var(--kb-ink-deep)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "korean-vline":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M15 26C15 16 22.5 11 32 11C41.5 11 49 16 49 26C49 38 40.5 51 32 55.5C23.5 51 15 38 15 26Z"
            fill="var(--kb-peach-soft)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M15 25C17 15 24 11 32 11C40 11 47 15 49 25C43 20 21 20 15 25Z" fill="var(--kb-ink-deep)" />
          <circle cx="24.5" cy="31" r="2.9" fill="var(--kb-ink-deep)" />
          <circle cx="39.5" cy="31" r="2.9" fill="var(--kb-ink-deep)" />
          <circle cx="23.6" cy="30" r="1" fill="var(--kb-surface-card)" />
          <circle cx="38.6" cy="30" r="1" fill="var(--kb-surface-card)" />
          <path d="M28.5 41C30.5 42.8 33.5 42.8 35.5 41" stroke="var(--kb-strawberry-deep)" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M52 14L53.2 17.2L56.4 18.4L53.2 19.6L52 22.8L50.8 19.6L47.6 18.4L50.8 17.2L52 14Z" fill="var(--kb-butter-deep)" />
        </svg>
      );

    case "cute-pout":
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="34" r="21" fill="var(--kb-peach-soft)" stroke="var(--kb-ink-deep)" strokeWidth="2.4" />
          <path d="M13 25C16 14 24 11 32 11C40 11 48 14 51 25C44 20 20 20 13 25Z" fill="var(--kb-ink-deep)" />
          <path d="M18 26.5L26 29.5M46 26.5L38 29.5" stroke="var(--kb-ink-deep)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="23.5" cy="34" r="3.4" fill="var(--kb-ink-deep)" />
          <circle cx="40.5" cy="34" r="3.4" fill="var(--kb-ink-deep)" />
          <circle cx="22.3" cy="32.7" r="1.3" fill="var(--kb-surface-card)" />
          <circle cx="39.3" cy="32.7" r="1.3" fill="var(--kb-surface-card)" />
          <path
            d="M23.5 46C26 40.5 38 40.5 40.5 46"
            stroke="var(--kb-strawberry-deep)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <ellipse cx="18.5" cy="40" rx="3.4" ry="2" fill="var(--kb-strawberry-soft)" />
          <ellipse cx="45.5" cy="40" rx="3.4" ry="2" fill="var(--kb-strawberry-soft)" />
        </svg>
      );

    default: {
      const p = params;
      const mouthRx = 7.5 * (1 + (p?.mouthScale ?? 0) * 0.75);
      const mouthRy = 3.2 * (1 + Math.max(-0.5, (p?.mouthScale ?? 0) * 1.0));
      const eyeR = 2.8 * (1 + (p?.eyeScale ?? 0) * 0.7);
      const rx = 20 * (1 + (p?.cheekPuff ?? 0) * 0.18 - (p?.faceShrink ?? 0) * 0.15);
      const ry = 21 * (1 + (p?.stretchY ?? 0) * 0.28 - (p?.faceShrink ?? 0) * 0.15);
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <ellipse
            cx="32"
            cy="34"
            rx={Math.max(13, Math.min(26, rx))}
            ry={Math.max(13, Math.min(27, ry))}
            fill="var(--kb-peach-soft)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2.4"
          />
          <circle cx="24" cy="31" r={Math.max(1.5, Math.min(6.5, eyeR))} fill="var(--kb-ink-deep)" />
          <circle cx="40" cy="31" r={Math.max(1.5, Math.min(6.5, eyeR))} fill="var(--kb-ink-deep)" />
          <ellipse
            cx="32"
            cy={43 + (p?.poutWarp ?? 0) * 2.5}
            rx={Math.max(3.5, Math.min(15, mouthRx))}
            ry={Math.max(1.5, Math.min(9, mouthRy))}
            fill="var(--kb-strawberry)"
            stroke="var(--kb-ink-deep)"
            strokeWidth="2"
          />
        </svg>
      );
    }
  }
}
