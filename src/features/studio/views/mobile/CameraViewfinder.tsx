"use client";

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
  onToggleGhost?: (enabled: boolean) => void;
  onChangeGhostOpacity?: (opacity: number) => void;
  gridEnabled: boolean;
  poseGuide: PoseGuideMode;
  selectedPoseId: string | null;
  onSelectPoseId: (id: string) => void;
  onOpenPosePicker?: () => void;
  onDismissPose: () => void;
  levelerEnabled?: boolean;
  levelerReading?: LevelerReading;
  onRequestLevelerIOS?: () => void;
  countdown: number | null;
  flashActive: boolean;
  fullBleed?: boolean;
  onRequestCamera: () => void;
  onCancelCameraRequest: () => void;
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
  onOpenPosePicker,
  onDismissPose,
  countdown,
  flashActive,
  fullBleed = false,
  onRequestCamera,
  onCancelCameraRequest,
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
  // Mobile keeps the camera full-bleed; only the ghost is cropped to the slot.
  const fitToSlot = !fullBleed;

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

      <div
        className={fitToSlot ? "booth-crop" : "relative size-full overflow-hidden"}
        style={
          !fitToSlot
            ? { visibility: ready ? "visible" : "hidden" }
            : {
                width: "min(100cqw, " + ratio * 100 + "cqh)",
                aspectRatio: ratio,
                visibility: ready ? "visible" : "hidden",
              }
        }
      >
        <canvas
          ref={canvasRef}
          className="size-full object-cover"
          style={!fitToSlot ? undefined : { transform: "scale(" + SLOT_BLEED_FACTOR + ")" }}
        />
        {fullBleed && showGhost && slot && ready && (
          <div
            aria-hidden="true"
            data-ghost-outside
            className="pointer-events-none absolute inset-0 grid"
            style={{
              gridTemplateColumns: `1fr min(100cqw, ${ratio * 100}cqh) 1fr`,
              gridTemplateRows: `1fr min(100cqh, ${100 / ratio}cqw) 1fr`,
            }}
          >
            <div className="col-span-3 col-start-1 row-start-1 bg-black/45" />
            <div className="col-start-1 row-start-2 bg-black/45" />
            <div className="col-start-3 row-start-2 bg-black/45" />
            <div className="col-span-3 col-start-1 row-start-3 bg-black/45" />
          </div>
        )}
        {showGhost && slot && ready && (
          <div
            data-ghost-slot
            className={fullBleed ? "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden" : "pointer-events-none absolute inset-0 overflow-hidden"}
            style={fullBleed ? { width: "min(100cqw, " + ratio * 100 + "cqh)", aspectRatio: ratio } : undefined}
          >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            aria-hidden
            alt=""
            src={activeFrame.imageUrl}
            data-ghost-overlay
            className="pointer-events-none absolute max-w-none"
            style={{
              width: 100 / slot.w + "%",
              height: 100 / slot.h + "%",
              left: (-100 * slot.x) / slot.w + "%",
              top: (-100 * slot.y) / slot.h + "%",
              opacity: ghostOpacity,
              transformOrigin:
                (slot.x + slot.w / 2) * 100 +
                "% " +
                (slot.y + slot.h / 2) * 100 +
                "%",
              transform: "rotate(" + -slot.rotation + "deg)",
            }}
          />
          </div>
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
            onOpenPosePicker={onOpenPosePicker}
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
            onCancelCameraRequest={onCancelCameraRequest}
            onTriggerUpload={onTriggerUpload}
          />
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
