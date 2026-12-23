"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type {
  CameraStatus,
  CaptureFlowMode,
  LevelerReading,
  PoseGuideMode,
  StudioFrame,
} from "../../core/studio-types";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { SLOT_BLEED_FACTOR } from "../../core/canvas-renderer";
import { CameraPermissionGate } from "./CameraPermissionGate";
import { PoseGuideOverlay } from "./PoseGuideOverlay";

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  status: CameraStatus;
  flowMode: CaptureFlowMode;
  activeFrame: StudioFrame | null;
  activeSlotIndex: number;
  ghostOverlayEnabled: boolean;
  ghostOpacity: number;
  gridEnabled: boolean;
  poseGuide: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPoseId: (id: string) => void;
  onDismissPose: () => void;
  levelerEnabled: boolean;
  levelerReading: LevelerReading;
  onRequestLevelerIOS: () => void;
  countdown: number | null;
  flashActive: boolean;
  onRequestCamera: () => void;
  onTriggerUpload: () => void;
}

export function CameraViewfinder({
  videoRef,
  canvasRef,
  status,
  flowMode,
  activeFrame,
  activeSlotIndex,
  ghostOverlayEnabled,
  ghostOpacity,
  gridEnabled,
  poseGuide,
  selectedPoseId,
  onSelectPoseId,
  onDismissPose,
  levelerEnabled,
  levelerReading,
  onRequestLevelerIOS,
  countdown,
  flashActive,
  onRequestCamera,
  onTriggerUpload,
}: CameraViewfinderProps) {
  const reduced = useReducedMotion();
  const showGhost =
    flowMode === "frame-first" && ghostOverlayEnabled && activeFrame !== null;
  const slot = activeFrame?.slots[activeSlotIndex] ?? activeFrame?.slots[0];
  const ratio = activeFrame && slot
    ? activeFrame.canvasWidth * slot.w / (activeFrame.canvasHeight * slot.h)
    : 4 / 3;
  const ready = status.kind === "ready";

  return (
    <div className="booth-window" data-ready={ready}>
      {/* Hidden hardware video element driving the 60fps Beauty renderer */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="pointer-events-none absolute h-px w-px opacity-0"
      />

      <div className="booth-crop" style={{
        width: "min(100cqw, " + ratio * 100 + "cqh)",
        aspectRatio: ratio,
        visibility: ready ? "visible" : "hidden",
      }}>
        <canvas ref={canvasRef} className="size-full object-cover"
          style={{transform:"scale(" + SLOT_BLEED_FACTOR + ")"}}/>
        {showGhost && slot && ready && (
          // eslint-disable-next-line @next/next/no-img-element
          <img aria-hidden alt="" src={activeFrame.imageUrl}
            className="pointer-events-none absolute max-w-none"
            style={{
              width: 100 / slot.w + "%", height: 100 / slot.h + "%",
              left: -100 * slot.x / slot.w + "%", top: -100 * slot.y / slot.h + "%",
              opacity: ghostOpacity,
              transformOrigin: (slot.x + slot.w / 2)*100 + "% " + (slot.y + slot.h / 2)*100 + "%",
              transform: "rotate(" + -slot.rotation + "deg)",
            }}
          />
        )}
        {gridEnabled && ready && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-1/3 inset-y-0 border-x border-kb-card/60" />
            <div className="absolute inset-x-0 inset-y-1/3 border-y border-kb-card/60" />
          </div>
        )}
        {ready && (
          <PoseGuideOverlay
            mode={poseGuide}
            selectedPoseId={selectedPoseId}
            onSelectPoseId={onSelectPoseId}
            onDismiss={onDismissPose}
          />
        )}
      </div>

      {/* Permission Pre-prompt / Error Recovery / Paused State */}
      {status.kind !== "ready" && (
        <div className="absolute inset-0 z-[var(--z-sticky)]">
          <CameraPermissionGate
            status={status}
            onRequestCamera={onRequestCamera}
            onTriggerUpload={onTriggerUpload}
          />
        </div>
      )}

      {/* Leveler Guide + iOS Permission Prompt */}
      {levelerEnabled && status.kind === "ready" && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center justify-center">
          {levelerReading.kind === "needs-ios-permission" ? (
            <button
              type="button"
              onClick={onRequestLevelerIOS}
              className="pointer-events-auto cursor-pointer rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] px-3.5 py-2 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-butter-deep)]"
            >
              Cho phép cảm biến nghiêng (iOS)
            </button>
          ) : levelerReading.kind === "active" ? (
            <div className="flex flex-col items-center gap-1">
              <div
                style={{ transform: `rotate(${-levelerReading.tiltDeg}deg)` }}
                className={cn(
                  "h-0.5 w-36 rounded-full transition-colors duration-150",
                  levelerReading.isLevel
                    ? "bg-[var(--kb-mint)] shadow-[0_0_8px_var(--kb-mint)]"
                    : "bg-[var(--kb-butter)]",
                )}
              />
              <span
                className={cn(
                  "kb-tabular rounded-[var(--kb-radius-pill)] px-2 py-0.5 text-[10px] font-black",
                  levelerReading.isLevel
                    ? "bg-[var(--kb-mint)] text-[var(--kb-surface-card)]"
                    : "bg-[var(--kb-ink-deep)]/65 text-[var(--kb-surface-card)]",
                )}
              >
                {levelerReading.isLevel
                  ? "Cân bằng 0°"
                  : `${levelerReading.tiltDeg > 0 ? "+" : ""}${levelerReading.tiltDeg.toFixed(1)}°`}
              </span>
            </div>
          ) : levelerReading.kind === "denied" ? (
            <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/75 px-3 py-1 text-[11px] font-extrabold text-[var(--kb-surface-card)]">
              Đã tắt quyền cảm biến nghiêng
            </span>
          ) : levelerReading.kind === "unsupported" ? (
            <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-ink-deep)]/75 px-3 py-1 text-[11px] font-extrabold text-[var(--kb-surface-card)]">
              Thiết bị không có cảm biến nghiêng
            </span>
          ) : null}
        </div>
      )}

      {/* Countdown Spring Number */}
      <AnimatePresence initial={false}>
        {countdown !== null && (
          <motion.div
            key={countdown}
            initial={reduced ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: reduced ? 1 : 1.35, opacity: 0 }}
            transition={{ duration: 0.15, ease: [0.34, 1.56, 0.64, 1] }}
            className="pointer-events-none absolute inset-0 z-[var(--z-sticky)] flex items-start justify-center pt-4"
          >
            <KittyMascot size={48} expression={countdown === 1 ? "camera" : "peek"} className="absolute top-1 left-[calc(50%+22px)] rotate-12"/>
            <span aria-live="assertive" className="kb-tabular flex size-[clamp(56px,10dvh,108px)] items-center justify-center rounded-full border-4 border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)]/90 text-5xl font-black text-[var(--kb-surface-card)] shadow-[0_6px_0_var(--kb-strawberry-deep)]">
              {countdown}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Screen Flash on Shutter */}
      <AnimatePresence>
        {flashActive && !reduced && (
          <motion.div
            initial={{ opacity: 0.88 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 z-[var(--z-header)] bg-[var(--kb-paper)]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
