import type { MascotExpression } from "./KittyMascot";

interface FaceProps {
  expression: MascotExpression;
  animate: boolean;
}

/**
 * High-mounted, wide-set kawaii face for the KittyBooth mochi cat.
 * Drawn in warm espresso ink (never harsh black) with specular eye glints
 * and natural 6s blink cross-fade.
 */
export function KittyMascotFace({ expression, animate }: FaceProps) {
  const blink = animate && (expression === "happy" || expression === "idle" || expression === "camera" || expression === "peek" || expression === "print");

  return (
    <g>
      {/* Soft oval strawberry-rose cheek blush */}
      <ellipse cx="86" cy="128" rx="18" ry="9.5" fill="var(--kb-mascot-blush)" opacity="0.62" />
      <ellipse cx="234" cy="128" rx="18" ry="9.5" fill="var(--kb-mascot-blush)" opacity="0.62" />

      {/* Eyes */}
      {expression === "happy" || expression === "countdown" ? (
        <g stroke="var(--kb-mascot-ink)" strokeWidth="6.5" strokeLinecap="round" fill="none">
          <path d="M104 102Q118 86 132 102" />
          <path d="M188 102Q202 86 216 102" />
        </g>
      ) : expression === "sleepy" || expression === "shy" ? (
        <g stroke="var(--kb-mascot-ink)" strokeWidth="5.5" strokeLinecap="round" fill="none">
          <path d="M104 100Q118 110 132 100" />
          <path d="M188 100Q202 110 216 100" />
        </g>
      ) : expression === "oops" || expression === "offline" ? (
        <g>
          <circle cx="118" cy="99" r="10.5" fill="var(--kb-mascot-ink)" />
          <circle cx="202" cy="99" r="10.5" fill="var(--kb-mascot-ink)" />
          <circle cx="114.5" cy="95.5" r="3.6" fill="var(--kb-surface-card)" />
          <circle cx="198.5" cy="95.5" r="3.6" fill="var(--kb-surface-card)" />
        </g>
      ) : (
        <>
          <g className={blink ? "kb-eyes-open" : undefined}>
            <ellipse cx="118" cy="99" rx="9.5" ry="10.5" fill="var(--kb-mascot-ink)" />
            <ellipse cx="202" cy="99" rx="9.5" ry="10.5" fill="var(--kb-mascot-ink)" />
            <circle cx="114.5" cy="94.5" r="3.4" fill="var(--kb-surface-card)" />
            <circle cx="198.5" cy="94.5" r="3.4" fill="var(--kb-surface-card)" />
            <circle cx="121.5" cy="103" r="1.7" fill="var(--kb-surface-card)" opacity="0.7" />
            <circle cx="205.5" cy="103" r="1.7" fill="var(--kb-surface-card)" opacity="0.7" />
          </g>
          {blink && (
            <g className="kb-eyes-closed">
              <rect x="106" y="96.5" width="24" height="5.5" rx="2.75" fill="var(--kb-mascot-ink)" />
              <rect x="190" y="96.5" width="24" height="5.5" rx="2.75" fill="var(--kb-mascot-ink)" />
            </g>
          )}
        </>
      )}

      {/* Tiny pink heart-nose */}
      <path
        d="M155 111C155 108 160 108 160 111C160 108 165 108 165 111C165 114.5 160 117.5 160 117.5C160 117.5 155 114.5 155 111Z"
        fill="var(--kb-strawberry)"
      />

      {/* Mouth */}
      {expression === "oops" || expression === "offline" ? (
        <ellipse cx="160" cy="129" rx="7" ry="8.5" fill="var(--kb-strawberry)" opacity="0.88" />
      ) : expression === "countdown" || expression === "print" ? (
        <path
          d="M145 121Q152.5 130 160 122Q167.5 130 175 121"
          stroke="var(--kb-mascot-ink)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : (
        <path
          d="M146 121Q153 129 160 121Q167 129 174 121"
          stroke="var(--kb-mascot-ink)"
          strokeWidth="4.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </g>
  );
}
