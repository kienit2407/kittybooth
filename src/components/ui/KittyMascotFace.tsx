import type { MascotExpression } from "./KittyMascot";

interface KittyMascotFaceProps {
  expression: MascotExpression;
  animate: boolean;
}

export function KittyMascotFace({ expression, animate }: KittyMascotFaceProps) {
  return (
    <>
      <g className={animate && expression === "happy" ? "kb-mascot-blink" : ""}>
        {expression === "happy" && (
          <>
            <circle cx="44" cy="60" r="4.6" fill="var(--kb-ink-deep)" />
            <circle cx="45.6" cy="58.4" r="1.5" fill="var(--kb-surface-card)" />
            <circle cx="76" cy="60" r="4.6" fill="var(--kb-ink-deep)" />
            <circle cx="77.6" cy="58.4" r="1.5" fill="var(--kb-surface-card)" />
          </>
        )}

        {expression === "peek" && (
          <>
            <path
              d="M38.5 61.5C40.5 56.5 47.5 56.5 49.5 61.5"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M70.5 61.5C72.5 56.5 79.5 56.5 81.5 61.5"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "camera" && (
          <>
            <circle cx="44" cy="59" r="4.6" fill="var(--kb-ink-deep)" />
            <circle cx="45.6" cy="57.4" r="1.6" fill="var(--kb-surface-card)" />
            <path
              d="M71 59.5C73 55.5 79 55.5 81 59.5"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "sleepy" && (
          <>
            <path
              d="M38.5 61C41 64.5 47 64.5 49.5 61"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M70.5 61C73 64.5 79 64.5 81.5 61"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "oops" && (
          <>
            <path
              d="M40 56L48 64M48 56L40 64"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M72 56L80 64M80 56L72 64"
              stroke="var(--kb-ink-deep)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "offline" && (
          <>
            <circle cx="44" cy="60" r="4.2" fill="var(--kb-ink-deep)" />
            <circle cx="76" cy="60" r="4.2" fill="var(--kb-ink-deep)" />
            <path
              d="M38 53L48 55M82 53L72 55"
              stroke="var(--kb-ink-soft)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        )}
      </g>

      <path
        d="M57 66.5C57 65 58.3 64 60 64C61.7 64 63 65 63 66.5C63 68 61.2 69.3 60 69.3C58.8 69.3 57 68 57 66.5Z"
        fill="var(--kb-strawberry)"
      />
      {expression === "oops" || expression === "offline" ? (
        <path
          d="M55 75.5C57.5 72.8 62.5 72.8 65 75.5"
          stroke="var(--kb-ink)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M52 72.5C54 76 58 75.8 60 72.4C62 75.8 66 76 68 72.5"
          stroke="var(--kb-ink)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </>
  );
}
