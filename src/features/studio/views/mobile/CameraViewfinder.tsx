"use client";

import { AnimatePresence, motion } from "motion/react";
import type {
  CameraStatus,
  CaptureFlowMode,
  LevelerReading,
  PoseGuideMode,
  StudioFrame,
} from "../../core/studio-types";
import { cn } from "@/lib/utils";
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
  levelerEnabled,
  levelerReading,
  onRequestLevelerIOS,
  countdown,
  flashActive,
  onRequestCamera,
  onTriggerUpload,
}: CameraViewfinderProps) {
  const showGhost =
    flowMode === "frame-first" && ghostOverlayEnabled && activeFrame !== null;
  const activeSlot =
    activeFrame?.slots.find((slot) => slot.index === activeSlotIndex) ??
    activeFrame?.slots[activeSlotIndex] ??
    activeFrame?.slots[0];

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[var(--kb-radius-card)] bg-[var(--kb-paper-deep)]">
      {/* Hidden hardware video element driving the 60fps Beauty renderer */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="pointer-events-none absolute h-px w-px opacity-0"
      />

      {/* Live WebGL / Canvas2D Beauty Viewfinder */}
      <canvas
        ref={canvasRef}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-200",
          status.kind === "ready" ? "opacity-100" : "opacity-0",
        )}
      />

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

      {/* Idol Ghost Overlay (Flow B) — works over live camera or preview */}
      {showGhost && status.kind === "ready" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-2"
        >
          <div
            className="relative max-h-full max-w-full"
            style={{
              aspectRatio: `${activeFrame.canvasWidth} / ${activeFrame.canvasHeight}`,
              height: "100%",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeFrame.imageUrl}
              alt=""
              style={{ opacity: ghostOpacity }}
              className="h-full w-full object-contain drop-shadow-sm"
            />
            {activeSlot && (
              <div
                style={{
                  left: `${activeSlot.x * 100}%`,
                  top: `${activeSlot.y * 100}%`,
                  width: `${activeSlot.w * 100}%`,
                  height: `${activeSlot.h * 100}%`,
                  transform: `rotate(${activeSlot.rotation}deg)`,
                }}
                className="absolute rounded-[4px] border-2 border-dashed border-[var(--kb-butter)] bg-[var(--kb-butter)]/10"
              />
            )}
          </div>
        </div>
      )}

      {/* 3x3 Rule-of-Thirds Grid */}
      {gridEnabled && status.kind === "ready" && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 left-1/3 w-px bg-[var(--kb-surface-card)]/55" />
          <div className="absolute inset-y-0 left-2/3 w-px bg-[var(--kb-surface-card)]/55" />
          <div className="absolute inset-x-0 top-1/3 h-px bg-[var(--kb-surface-card)]/55" />
          <div className="absolute inset-x-0 top-2/3 h-px bg-[var(--kb-surface-card)]/55" />
        </div>
      )}

      {/* Pose Guide Silhouettes */}
      {status.kind === "ready" && <PoseGuideOverlay mode={poseGuide} />}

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
      <AnimatePresence mode="wait">
        {countdown !== null && (
          <motion.div
            key={countdown}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.34, 1.56, 0.64, 1] }}
            className="pointer-events-none absolute inset-0 z-[var(--z-sticky)] flex items-center justify-center"
          >
            <span className="kb-tabular flex h-24 w-24 items-center justify-center rounded-full border-4 border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)]/90 text-5xl font-black text-[var(--kb-surface-card)] shadow-[0_6px_0_var(--kb-strawberry-deep)]">
              {countdown}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Screen Flash on Shutter */}
      <AnimatePresence>
        {flashActive && (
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
