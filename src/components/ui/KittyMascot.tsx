import { cn } from "@/lib/utils";
import { KittyMascotFace } from "./KittyMascotFace";

export type MascotExpression =
  | "happy"
  | "peek"
  | "camera"
  | "sleepy"
  | "oops"
  | "offline";

interface KittyMascotProps {
  expression?: MascotExpression;
  size?: number;
  animate?: boolean;
  className?: string;
  label?: string;
}

export function KittyMascot({
  expression = "happy",
  size = 112,
  animate = true,
  className,
  label = "Linh vật mèo KittyBooth",
}: KittyMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label={label}
      className={cn(
        "shrink-0 select-none overflow-visible",
        animate && "kb-mascot-bob",
        className,
      )}
    >
      {expression !== "peek" && (
        <ellipse
          cx="60"
          cy="108"
          rx="32"
          ry="6"
          fill="var(--kb-ink-line-strong)"
          opacity="0.45"
        />
      )}

      <g className="ni-ears">
        <path
          d="M27 52L21 20C20 15.5 24.8 12.6 28.6 15.2L49 29.5Z"
          fill="var(--kb-surface-card)"
          stroke="var(--kb-ink)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M29.5 44L26.2 24.8L41.8 35.4Z"
          fill="var(--kb-strawberry-soft)"
        />
        <path
          d="M93 52L99 20C100 15.5 95.2 12.6 91.4 15.2L71 29.5Z"
          fill="var(--kb-surface-card)"
          stroke="var(--kb-ink)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M90.5 44L93.8 24.8L78.2 35.4Z"
          fill="var(--kb-strawberry-soft)"
        />
      </g>

      <path
        d="M22 64C22 40.5 38.5 27 60 27C81.5 27 98 40.5 98 64C98 86.5 82.5 99 60 99C37.5 99 22 86.5 22 64Z"
        fill="var(--kb-surface-card)"
        stroke="var(--kb-ink)"
        strokeWidth="3.2"
      />

      <path
        d="M48 28.5C55 27 65 27 72 28.5C70 37 66 41 60 41C54 41 50 37 48 28.5Z"
        fill="var(--kb-butter)"
        opacity="0.85"
      />
      <path
        d="M54 31.5V37M60 30.5V37.5M66 31.5V37"
        stroke="var(--kb-butter-deep)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      <ellipse cx="35.5" cy="71" rx="7.5" ry="4.5" fill="var(--kb-strawberry-soft)" />
      <ellipse cx="84.5" cy="71" rx="7.5" ry="4.5" fill="var(--kb-strawberry-soft)" />

      <path
        d="M15 64H26M14 72L25.5 70.5M105 64H94M106 72L94.5 70.5"
        stroke="var(--kb-ink-soft)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      <KittyMascotFace expression={expression} animate={animate} />

      {expression === "camera" ? (
        <g>
          <rect
            x="44"
            y="81"
            width="32"
            height="22"
            rx="6"
            fill="var(--kb-strawberry)"
            stroke="var(--kb-ink)"
            strokeWidth="2.8"
          />
          <circle
            cx="60"
            cy="92"
            r="6.2"
            fill="var(--kb-surface-card)"
            stroke="var(--kb-ink)"
            strokeWidth="2.4"
          />
          <circle cx="60" cy="92" r="2.8" fill="var(--kb-sky)" />
          <circle cx="70" cy="86.5" r="1.6" fill="var(--kb-butter)" />
        </g>
      ) : (
        <g>
          <path
            d="M60 96L49 91.5C47.5 90.8 46 92 46 93.7V101.3C46 103 47.5 104.2 49 103.5L60 99Z"
            fill="var(--kb-strawberry)"
            stroke="var(--kb-ink)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M60 96L71 91.5C72.5 90.8 74 92 74 93.7V101.3C74 103 72.5 104.2 71 103.5L60 99Z"
            fill="var(--kb-strawberry)"
            stroke="var(--kb-ink)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle
            cx="60"
            cy="97.5"
            r="3.8"
            fill="var(--kb-butter)"
            stroke="var(--kb-ink)"
            strokeWidth="2.4"
          />
        </g>
      )}
    </svg>
  );
}
