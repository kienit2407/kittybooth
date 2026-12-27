"use client";

import { useState } from "react";
import { PhotoPrintShortcut } from "./PhotoPrintShortcut";
import { motion } from "motion/react";

interface StripPrintOptionsProps {
  photoUrl: string;
  skipMotion: boolean;
  reducedMotion: boolean;
  onRevealComplete: () => void;
}

export function StripPrintOptions({ photoUrl, skipMotion, reducedMotion, onRevealComplete }: StripPrintOptionsProps) {
  const [copies, setCopies] = useState<1 | 2>(1);
  return (
    <>
      <div className="relative -mt-4 flex h-[var(--kb-print-height,clamp(148px,29dvh,312px))] w-[84%] max-w-[280px] justify-center overflow-hidden pb-4">
        <motion.div
          initial={skipMotion ? false : { y: "-100%" }}
          animate={{ y: 0 }}
          transition={{ duration: skipMotion ? 0 : 1.25, ease: [0.35, 0, 0.2, 1] }}
          onAnimationComplete={onRevealComplete}
          data-testid="strip-print-preview"
          className="relative aspect-[2/3] h-full max-w-full overflow-hidden rounded-[6px] border border-[var(--kb-ink-line)] bg-white shadow-[var(--kb-shadow-sticker)]"
        >
          {([0, 1] as const).map((index) => (
            <motion.img
              key={index}
              src={photoUrl}
              alt={index === 0 ? "Ảnh vừa in trên giấy 4×6" : ""}
              aria-hidden={index === 1 || undefined}
              initial={false}
              animate={{
                x: copies === 1 ? "50%" : index === 0 ? "0%" : "100%",
                opacity: index === 1 && copies === 1 ? 0 : 1,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 h-full w-1/2 object-contain"
            />
          ))}
        </motion.div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5" role="group" aria-label="Số dải ảnh">
        {([1, 2] as const).map((count) => (
          <button
            type="button"
            key={count}
            aria-pressed={copies === count}
            className={`relative inline-flex min-h-11 items-center justify-center rounded-full px-3.5 text-xs font-extrabold transition-transform active:scale-95 ${copies === count ? "text-[var(--kb-ink-deep)]" : "text-[var(--kb-ink-soft)]"}`}
            onClick={() => setCopies(count)}
          >
            <span aria-hidden="true" className="absolute inset-x-0 inset-y-1.5 rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]" />
            {copies === count && (
              <motion.span
                layoutId="strip-print-selected-chip"
                className="absolute inset-x-0 inset-y-1.5 rounded-full border border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              <span aria-hidden="true" className="flex gap-0.5">
                {Array.from({ length: count }, (_, n) => (
                  <span key={n} className="flex h-4 w-1.5 flex-col justify-evenly rounded-[2px] border border-current p-px">
                    {[0, 1, 2, 3].map((cell) => <span key={cell} className="h-px w-full bg-current" />)}
                  </span>
                ))}
              </span>
              {count} dải
            </span>
          </button>
        ))}
        <span className="text-[10px] font-bold text-[var(--kb-ink-soft)]">4×6 inch</span>
      </div>
      <PhotoPrintShortcut photoUrl={photoUrl} strip copies={copies} />
    </>
  );
}
