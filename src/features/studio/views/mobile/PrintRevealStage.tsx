"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PhotoPrintShortcut } from "../../components/export/PhotoPrintShortcut";
import { StripPrintOptions } from "../../components/export/StripPrintOptions";
import { PrintCelebration } from "../../components/export/PrintCelebration";
import { uiSfx } from "../../core/ui-sfx";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyLoader } from "@/components/ui/KittyLoader";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface PrintRevealStageProps {
  previewUrl: string | null;
  stripPrint?: boolean;
  printEnabled?: boolean;
  landscapePrint?: boolean;
  rendering: boolean;
  errorMessage?: string | null;
  revealed: boolean;
  onRetry?: () => void;
  onRevealComplete: () => void;
  onSkipReveal: () => void;
}

export function PrintRevealStage({
  previewUrl,
  stripPrint = false,
  printEnabled = false,
  landscapePrint = false,
  rendering,
  errorMessage,
  revealed,
  onRetry,
  onRevealComplete,
  onSkipReveal,
}: PrintRevealStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const skipMotion = Boolean(prefersReducedMotion || revealed);
  const [celebrate, setCelebrate] = useState(false);
  const wasRevealed = useRef(revealed);

  useEffect(() => {
    if (revealed && !wasRevealed.current) {
      uiSfx.playEvent("printDone");
      setCelebrate(true);
      const t = window.setTimeout(() => setCelebrate(false), 2000);
      wasRevealed.current = true;
      return () => window.clearTimeout(t);
    }
    wasRevealed.current = revealed;
  }, [revealed]);

  if (errorMessage) {
    return (
      <div role="alert" className="flex flex-col items-center py-4 text-center">
        <KittyMascot expression="oops" size={72} />
        <p className="mt-2 text-sm font-bold">{errorMessage}</p>
        {onRetry && (
          <KittyButton className="mt-3" leftIcon={<RetryActionIcon />} onClick={onRetry}>
            Thử in lại
          </KittyButton>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center rounded-[var(--kb-radius-card)] bg-[var(--kb-paper-grid)] px-5 pt-3">
      <PrintCelebration active={celebrate} />
      <div className="flex w-full max-w-xs flex-col items-center">
        <KittyMascot expression={revealed ? "print" : "peek"} size={74} className="-mb-4" />
        <div
          aria-hidden="true"
          className="relative flex w-full justify-center rounded-t-[var(--kb-radius-tile)] rounded-b-[6px] border-b-4 border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] px-3 py-2 shadow-[var(--kb-shadow-soft)]"
        >
          <div className="h-3 w-full rounded-full bg-[var(--kb-ink-deep)]" />
        </div>
      </div>
      {stripPrint && !rendering && previewUrl ? (
        <StripPrintOptions
          key={previewUrl}
          photoUrl={previewUrl}
          skipMotion={skipMotion}
          reducedMotion={Boolean(prefersReducedMotion)}
          onRevealComplete={() => { if (!revealed) onRevealComplete(); }}
        />
      ) : (
      <div className="relative -mt-4 flex h-[var(--kb-print-height,clamp(148px,29dvh,312px))] w-[84%] max-w-[280px] justify-center overflow-hidden pb-4">
        {rendering || !previewUrl ? (
          <div className="flex h-full w-full items-center justify-center">
            <KittyLoader
              variant="pill"
              expression="print"
              label="Đang in ảnh HD"
            />
          </div>
        ) : (
          <motion.div
            key={previewUrl}
            initial={skipMotion ? false : { y: "-100%" }}
            animate={{ y: 0 }}
            transition={{ duration: skipMotion ? 0 : 1.25, ease: [0.35, 0, 0.2, 1] }}
            onAnimationComplete={() => {
              if (!revealed) onRevealComplete();
            }}
            className="flex max-w-full items-start justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Ảnh vừa in"
              className="max-h-full max-w-full rounded-[6px] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] object-contain shadow-[var(--kb-shadow-sticker)]"
            />
          </motion.div>
        )}
      </div>
      )}
      {printEnabled && !stripPrint && !rendering && previewUrl && (
        <PhotoPrintShortcut key={previewUrl} photoUrl={previewUrl} landscape={landscapePrint} />
      )}
      {!rendering && previewUrl && !skipMotion && (
        <button
          type="button"
          onClick={onSkipReveal}
          className={`absolute right-2 ${stripPrint ? "bottom-20" : printEnabled ? "bottom-11" : "bottom-2"} min-h-11 cursor-pointer rounded-[var(--kb-radius-control)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold hover:bg-[var(--kb-paper)]`}
        >
          Bỏ qua
        </button>
      )}
    </div>
  );
}
