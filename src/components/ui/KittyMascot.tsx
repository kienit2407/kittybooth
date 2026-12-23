import { cn } from "@/lib/utils";
import { KittyMascotFace } from "./KittyMascotFace";

export type MascotExpression =
  | "idle"
  | "happy"
  | "peek"
  | "camera"
  | "countdown"
  | "print"
  | "idol"
  | "shy"
  | "sleepy"
  | "oops"
  | "offline";

interface KittyMascotProps {
  expression?: MascotExpression;
  /** Switches Kitty's face & cheeks into melting, clingy "nhõng nhẽo" purring mode while keeping her current prop. */
  purring?: boolean;
  size?: number;
  animate?: boolean;
  className?: string;
  label?: string;
}

/**
 * Original KittyBooth Mochi Cream-Peach Calico Cat Mascot.
 * Soft flat-fill silhouette (no harsh black outlines) with high-mounted kawaii face,
 * natural ear-twitch & blink animations, and modular photobooth props.
 */
export function KittyMascot({
  expression = "happy",
  purring = false,
  size = 112,
  animate = true,
  className,
  label = "Linh vật mèo KittyBooth",
}: KittyMascotProps) {
  const isPeek = expression === "peek";

  return (
    <svg
      width={size}
      height={size}
      viewBox={isPeek ? "-8 -10 336 220" : "-8 -14 336 310"}
      fill="none"
      role="img"
      aria-label={label}
      className={cn(
        "shrink-0 select-none overflow-visible",
        animate && !isPeek && "kb-mascot-bob",
        className,
      )}
    >
      {/* Left Ear (with soft calico ginger tip & natural ear twitch) */}
      <g className={animate ? "kb-ear-l" : undefined}>
        <path
          d="M64 112C48 62 56 22 76 16C94 11 124 38 142 66Z"
          fill="var(--kb-mascot-patch)"
        />
        <path
          d="M74 96C66 64 70 40 82 36C93 33 110 50 120 70Z"
          fill="var(--kb-mascot-ear-inner)"
        />
      </g>

      {/* Right Ear */}
      <g className={animate ? "kb-ear-r" : undefined}>
        <path
          d="M256 112C272 62 264 22 244 16C226 11 196 38 178 66Z"
          fill="var(--kb-mascot-fur)"
        />
        <path
          d="M246 96C254 64 250 40 238 36C227 33 210 50 200 70Z"
          fill="var(--kb-mascot-ear-inner)"
        />
      </g>

      {/* Plump Unified Mochi Cat Body (1.22:1 ratio, zero harsh outline) */}
      <ellipse cx="160" cy="156" rx="146" ry="120" fill="var(--kb-mascot-fur)" />

      {/* Warm Calico Peach-Ginger Crown Patch (left brow) */}
      <path
        d="M52 108C72 62 126 38 172 42C154 74 118 96 64 116Z"
        fill="var(--kb-mascot-patch)"
        opacity="0.88"
      />

      {/* Soft Cream Belly Highlight */}
      {!isPeek && (
        <ellipse cx="160" cy="212" rx="88" ry="54" fill="var(--kb-mascot-belly)" opacity="0.72" />
      )}

      {/* Subtle Forehead Tabby Marks */}
      <g fill="var(--kb-mascot-stripe)" opacity="0.55">
        <rect x="155" y="42" width="10" height="22" rx="5" />
        <rect x="137" y="47" width="8.5" height="17" rx="4.25" transform="rotate(-12 137 47)" />
        <rect x="175" y="47" width="8.5" height="17" rx="4.25" transform="rotate(12 175 47)" />
      </g>

      {/* Delicate Soft Whiskers */}
      <g stroke="var(--kb-mascot-ink)" strokeWidth="3.5" strokeLinecap="round" opacity="0.28">
        <path d="M22 126L50 130" />
        <path d="M25 144L52 142" />
        <path d="M298 126L270 130" />
        <path d="M295 144L268 142" />
      </g>

      {/* Face (Eyes, Heart Nose, Mouth, Cheek Blush) */}
      <KittyMascotFace expression={expression} purring={purring} animate={animate} />

      {/* Extra floating pastel hearts when Kitty is being petted / purring nhõng nhẽo */}
      {purring && (
        <g aria-hidden="true">
          <path
            d="M34 52C34 45 43 45 43 52C43 45 52 45 52 52C52 60 43 66 43 66C43 66 34 60 34 52Z"
            fill="var(--kb-strawberry)"
            opacity="0.92"
          />
          <path
            d="M276 34C276 28 284 28 284 34C284 28 292 28 292 34C292 41 284 46 284 46C284 46 276 41 276 34Z"
            fill="var(--kb-strawberry)"
            opacity="0.86"
          />
          <path
            d="M294 74L297 82L305 85L297 88L294 96L291 88L283 85L291 82Z"
            fill="var(--kb-butter)"
          />
        </g>
      )}

      {/* Expression-specific Photobooth Props */}
      {expression === "camera" && (
        <g transform="translate(86 150)">
          <rect x="24" y="0" width="32" height="18" rx="7" fill="var(--kb-butter)" />
          <rect x="0" y="12" width="148" height="86" rx="22" fill="var(--kb-strawberry)" />
          <rect x="0" y="84" width="148" height="14" rx="7" fill="var(--kb-strawberry-deep)" opacity="0.55" />
          <circle cx="74" cy="55" r="31" fill="var(--kb-surface-card)" />
          <circle cx="74" cy="55" r="21" fill="var(--kb-ink-deep)" />
          <circle cx="74" cy="55" r="14" fill="var(--kb-sky)" />
          <circle cx="81" cy="48" r="5" fill="var(--kb-surface-card)" />
          <circle cx="67" cy="61" r="2.5" fill="var(--kb-surface-card)" opacity="0.7" />
          <circle cx="122" cy="31" r="6.5" fill="var(--kb-butter)" />
        </g>
      )}

      {expression === "print" && (
        <g transform="translate(194 134) rotate(11)">
          <rect x="0" y="0" width="70" height="128" rx="10" fill="var(--kb-surface-card)" />
          <rect x="8" y="10" width="54" height="30" rx="5" fill="var(--kb-peach-soft)" />
          <rect x="8" y="46" width="54" height="30" rx="5" fill="var(--kb-butter-soft)" />
          <rect x="8" y="82" width="54" height="30" rx="5" fill="var(--kb-mint-soft)" />
          <circle cx="35" cy="120" r="3" fill="var(--kb-strawberry)" />
        </g>
      )}

      {expression === "idol" && (
        <g>
          {/* Pastel star sunglasses */}
          <rect x="82" y="84" width="66" height="34" rx="17" fill="var(--kb-strawberry)" opacity="0.92" />
          <rect x="172" y="84" width="66" height="34" rx="17" fill="var(--kb-strawberry)" opacity="0.92" />
          <path d="M148 99H172" stroke="var(--kb-strawberry-deep)" strokeWidth="6" strokeLinecap="round" />
          <path d="M96 94L112 94" stroke="var(--kb-surface-card)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <path d="M186 94L202 94" stroke="var(--kb-surface-card)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          {/* Butter Idol Lightstick */}
          <g transform="translate(242 130) rotate(18)">
            <rect x="14" y="42" width="14" height="54" rx="7" fill="var(--kb-surface-card)" />
            <circle cx="21" cy="24" r="24" fill="var(--kb-butter)" />
            <path d="M21 8L24.5 18.5L35 22L24.5 25.5L21 36L17.5 25.5L7 22L17.5 18.5Z" fill="var(--kb-surface-card)" />
          </g>
        </g>
      )}

      {(expression === "countdown" || expression === "happy") && (
        <g fill="var(--kb-butter)">
          <path d="M294 38L298 50L310 54L298 58L294 70L290 58L278 54L290 50Z" />
          <circle cx="28" cy="64" r="6" fill="var(--kb-strawberry)" opacity="0.7" />
        </g>
      )}

      {/* Stubby Plush Paws */}
      {isPeek ? (
        <g>
          <ellipse cx="86" cy="196" rx="34" ry="20" fill="var(--kb-mascot-belly)" />
          <ellipse cx="234" cy="196" rx="34" ry="20" fill="var(--kb-mascot-belly)" />
          <ellipse cx="86" cy="199" rx="14" ry="8" fill="var(--kb-mascot-blush)" opacity="0.45" />
          <ellipse cx="234" cy="199" rx="14" ry="8" fill="var(--kb-mascot-blush)" opacity="0.45" />
        </g>
      ) : expression === "countdown" ? (
        <g>
          <ellipse cx="64" cy="172" rx="28" ry="19" transform="rotate(-32 64 172)" fill="var(--kb-mascot-belly)" />
          <ellipse cx="256" cy="172" rx="28" ry="19" transform="rotate(32 256 172)" fill="var(--kb-mascot-belly)" />
        </g>
      ) : (
        <g>
          <ellipse cx="94" cy="252" rx="33" ry="19" fill="var(--kb-mascot-belly)" />
          <ellipse cx="226" cy="252" rx="33" ry="19" fill="var(--kb-mascot-belly)" />
        </g>
      )}
    </svg>
  );
}
