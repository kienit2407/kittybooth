"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CaptureAudioEngine } from "../core/capture-audio";
import type { StudioShot } from "../core/studio-types";
import type { BeautyCanvasRenderer } from "../core/webgl-beauty";
import { useStudioStore } from "./useStudioStore";

interface UseCountdownTriggerParams {
  isCameraReady: boolean;
  rendererRef: React.RefObject<BeautyCanvasRenderer | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  audioRef: React.RefObject<CaptureAudioEngine | null>;
  onShotCaptured?: (shot: StudioShot) => void;
}

export function useCountdownTrigger({
  isCameraReady,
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

  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    isCameraReadyRef.current = isCameraReady;
  }, [isCameraReady]);

  const cancelCountdown = useCallback(() => {
    captureTokenRef.current += 1;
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
      captureTokenRef.current += 1;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
      const reject = rejectRef.current;
      rejectRef.current = null;
      reject?.();
    };
  }, []);

  const triggerCapture = useCallback(
    async (targetSlotIndex: number): Promise<StudioShot | null> => {
      if (!isCameraReadyRef.current || !rendererRef.current || !canvasRef.current) {
        return null;
      }
      if (isCapturing) return null;

      const token = ++captureTokenRef.current;
      setIsCapturing(true);
      const timerSeconds = useStudioStore.getState().toolbar.timerSeconds;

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

        if (
          !isMountedRef.current ||
          !isCameraReadyRef.current ||
          token !== captureTokenRef.current ||
          !rendererRef.current ||
          !canvasRef.current
        ) {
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

        const blob = await rendererRef.current.captureBlob("image/jpeg", 0.94);

        if (
          !isMountedRef.current ||
          !isCameraReadyRef.current ||
          token !== captureTokenRef.current
        ) {
          return null;
        }

        const objectUrl = URL.createObjectURL(blob);
        const { toolbar } = useStudioStore.getState();

        const shot: StudioShot = {
          id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          slotIndex: targetSlotIndex,
          source: "camera",
          blob,
          objectUrl,
          width: canvasRef.current?.width || 1280,
          height: canvasRef.current?.height || 960,
          mirrored: toolbar.mirror,
          createdAt: Date.now(),
        };

        onShotCaptured?.(shot);
        return shot;
      } catch {
        return null;
      } finally {
        if (isMountedRef.current && token === captureTokenRef.current) {
          setIsCapturing(false);
          setCountdown(null);
        }
      }
    },
    [audioRef, canvasRef, isCapturing, onShotCaptured, rendererRef],
  );

  return {
    countdown,
    flashActive,
    isCapturing,
    triggerCapture,
    cancelCountdown,
  };
}
