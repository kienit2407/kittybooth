"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { canCommitCapture } from "../core/booth-sequence";
import type { CaptureAudioEngine } from "../core/capture-audio";
import { cloneFaceArConfig, hasActiveFaceAr } from "../core/face-ar-types";
import type { StudioShot } from "../core/studio-types";
import type { BeautyCanvasRenderer } from "../core/webgl-beauty";
import { useStudioStore } from "./useStudioStore";

interface UseCountdownTriggerParams {
  isCameraReady: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  rendererRef: React.RefObject<BeautyCanvasRenderer | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  audioRef: React.RefObject<CaptureAudioEngine | null>;
  onShotCaptured?: (shot: StudioShot) => void;
}

export function useCountdownTrigger({
  isCameraReady,
  videoRef,
  rendererRef,
  canvasRef,
  audioRef,
  onShotCaptured,
}: UseCountdownTriggerParams) {
  const timerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const rejectRef = useRef<(() => void) | null>(null);
  const isMountedRef = useRef(true);
  const isCameraReadyRef = useRef(isCameraReady);
  const captureTokenRef = useRef(0);
  const busyRef = useRef(false);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    isCameraReadyRef.current = isCameraReady;
  }, [isCameraReady]);

  const cancelCountdown = useCallback(() => {
    captureTokenRef.current += 1;
    busyRef.current = false;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (isMountedRef.current) {
      setCountdown(null);
      setIsCapturing(false);
    }
    const reject = rejectRef.current;
    rejectRef.current = null;
    reject?.();
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelCountdown();
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
    };
  }, [cancelCountdown]);

  const triggerCapture = useCallback(
    async (targetSlotIndex: number): Promise<StudioShot | null> => {
      if (!isCameraReadyRef.current || !rendererRef.current || !canvasRef.current) {
        return null;
      }
      if (busyRef.current || !isMountedRef.current || document.hidden) return null;

      const before = useStudioStore.getState();
      const token = ++captureTokenRef.current;
      busyRef.current = true;
      setIsCapturing(true);
      const timerSeconds = before.toolbar.timerSeconds;
      const isCurrent = () =>
        isMountedRef.current && isCameraReadyRef.current && !document.hidden &&
        token === captureTokenRef.current &&
        canCommitCapture(before, useStudioStore.getState(), targetSlotIndex);

      try {
        if (timerSeconds > 0) {
          await new Promise<void>((resolve, reject) => {
            rejectRef.current = () => reject(new Error("cancelled"));
            let remaining: number = timerSeconds;
            setCountdown(remaining);
            audioRef.current?.playCountdownBeep(remaining === 1);

            const step = () => {
              remaining -= 1;
              if (remaining <= 0) {
                timerRef.current = null;
                rejectRef.current = null;
                if (isMountedRef.current) setCountdown(null);
                resolve();
                return;
              }
              if (isMountedRef.current) setCountdown(remaining);
              audioRef.current?.playCountdownBeep(remaining === 1);
              timerRef.current = window.setTimeout(step, 1000);
            };

            timerRef.current = window.setTimeout(step, 1000);
          });
        }

        if (!isCurrent() || !rendererRef.current || !canvasRef.current) {
          return null;
        }

        audioRef.current?.playShutterClick();
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(18);
          } catch {
            // Ignore haptics errors
          }
        }

        setFlashActive(true);
        if (flashTimerRef.current !== null) {
          window.clearTimeout(flashTimerRef.current);
        }
        flashTimerRef.current = window.setTimeout(() => {
          flashTimerRef.current = null;
          if (isMountedRef.current) setFlashActive(false);
        }, 180);

        const { beauty, toolbar, faceAr } = useStudioStore.getState();
        const { width, height } = canvasRef.current;
        const { mirror } = toolbar;
        const arActive = hasActiveFaceAr(faceAr);
        const previewBlob = arActive
          ? await rendererRef.current.captureBlob("image/jpeg", 0.86)
          : undefined;
        const blob =
          videoRef.current && videoRef.current.readyState >= 2
            ? await rendererRef.current.captureRawBeautyBlob(
                videoRef.current,
                beauty,
                mirror,
                "image/jpeg",
                0.94,
              )
            : await rendererRef.current.captureBlob("image/jpeg", 0.94);
        if (!isCurrent()) return null;

        const objectUrl = URL.createObjectURL(blob);
        const previewObjectUrl = previewBlob
          ? URL.createObjectURL(previewBlob)
          : undefined;

        const shot: StudioShot = {
          id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          slotIndex: targetSlotIndex,
          source: "camera",
          blob,
          objectUrl,
          ...(previewBlob && previewObjectUrl
            ? { previewBlob, previewObjectUrl }
            : {}),
          width,
          height,
          mirrored: mirror,
          createdAt: Date.now(),
          ...(arActive ? { faceAr: cloneFaceArConfig(faceAr) } : {}),
        };

        onShotCaptured?.(shot);
        return shot;
      } catch {
        if (isCurrent()) {
          kittyToast.error({
            id: "capture-error",
            title: "Chưa lưu được ảnh",
            description: "Bấm chụp để thử lại. Các ảnh trước vẫn còn.",
          });
        }
        return null;
      } finally {
        if (isMountedRef.current && token === captureTokenRef.current) {
          busyRef.current = false;
          setIsCapturing(false);
          setCountdown(null);
        }
      }
    },
    [audioRef, canvasRef, onShotCaptured, rendererRef, videoRef],
  );

  return {
    countdown,
    flashActive,
    isCapturing,
    triggerCapture,
    cancelCountdown,
  };
}
