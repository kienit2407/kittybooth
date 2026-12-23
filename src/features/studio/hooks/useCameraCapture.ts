"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CaptureAudioEngine } from "../core/capture-audio";
import {
  hasMultipleCameras,
  mapCameraError,
  requestCameraStream,
  stopMediaStream,
} from "../core/camera-stream";
import type {
  CameraFacingMode,
  CameraStatus,
  StudioShot,
} from "../core/studio-types";
import {
  BeautyCanvasRenderer,
  type BeautyEngineMode,
} from "../core/webgl-beauty";
import { useCountdownTrigger } from "./useCountdownTrigger";
import { useStudioStore } from "./useStudioStore";
import { useVideoRecording } from "./useVideoRecording";

export interface UseCameraCaptureResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  status: CameraStatus;
  engineMode: BeautyEngineMode;
  canFlipCamera: boolean;
  canRecordVideo: boolean;
  countdown: number | null;
  flashActive: boolean;
  isCapturing: boolean;
  isRecording: boolean;
  recordingMs: number;
  startCamera: (overrideFacing?: CameraFacingMode) => Promise<void>;
  stopCamera: () => void;
  flipCamera: () => Promise<void>;
  triggerCapture: (targetSlotIndex: number) => Promise<StudioShot | null>;
  cancelCountdown: () => void;
  toggleRecording: () => Promise<void>;
}

export function useCameraCapture(
  onShotCaptured?: (shot: StudioShot) => void,
  onRecordingNotice?: (message: string, tone: "info" | "success" | "error") => void,
): UseCameraCaptureResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rendererRef = useRef<BeautyCanvasRenderer | null>(null);
  const audioRef = useRef<CaptureAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  const startSeqRef = useRef(0);
  const resumeAfterHiddenRef = useRef(false);

  const [status, setStatus] = useState<CameraStatus>({ kind: "pre-prompt" });
  const [engineMode, setEngineMode] = useState<BeautyEngineMode>("webgl");
  const [canFlipCamera, setCanFlipCamera] = useState(true);

  const soundMuted = useStudioStore((s) => s.toolbar.soundMuted);
  const updateToolbar = useStudioStore((s) => s.updateToolbar);

  const isReady = status.kind === "ready";
  const recording = useVideoRecording(canvasRef, isReady, onRecordingNotice);
  const { stopRecording } = recording;

  const { countdown, flashActive, isCapturing, triggerCapture, cancelCountdown } =
    useCountdownTrigger({
      isCameraReady: isReady,
      videoRef,
      rendererRef,
      canvasRef,
      audioRef,
      onShotCaptured,
    });

  useEffect(() => {
    const engine = new CaptureAudioEngine();
    audioRef.current = engine;

    const onRecover = () => {
      if (document.visibilityState !== "hidden") {
        engine.recover();
      }
    };
    const onGestureRecover = () => engine.recover();

    document.addEventListener("visibilitychange", onRecover);
    window.addEventListener("pageshow", onRecover);
    window.addEventListener("focus", onRecover);
    window.addEventListener("pointerdown", onGestureRecover, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", onGestureRecover, {
      capture: true,
      passive: true,
    });

    return () => {
      document.removeEventListener("visibilitychange", onRecover);
      window.removeEventListener("pageshow", onRecover);
      window.removeEventListener("focus", onRecover);
      window.removeEventListener("pointerdown", onGestureRecover, true);
      window.removeEventListener("touchstart", onGestureRecover, true);
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setMuted(soundMuted);
  }, [soundMuted]);

  const stopRenderLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startRenderLoop = useCallback(() => {
    stopRenderLoop();
    const tick = () => {
      if (!isMountedRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        if (!rendererRef.current) {
          rendererRef.current = new BeautyCanvasRenderer(canvas);
          setEngineMode(rendererRef.current.mode);
        }
        const { beauty, toolbar } = useStudioStore.getState();
        rendererRef.current.render(video, beauty, toolbar.mirror);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopRenderLoop]);

  const stopCamera = useCallback(() => {
    startSeqRef.current += 1;
    cancelCountdown();
    stopRenderLoop();
    void stopRecording();
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, [cancelCountdown, stopRecording, stopRenderLoop]);

  const startCamera = useCallback(
    async (overrideFacing?: CameraFacingMode) => {
      const seq = ++startSeqRef.current;
      const targetFacing =
        overrideFacing ?? useStudioStore.getState().toolbar.facingMode;

      cancelCountdown();
      await stopRecording();
      if (!isMountedRef.current || seq !== startSeqRef.current) return;

      setStatus({ kind: "requesting" });
      stopRenderLoop();
      stopMediaStream(streamRef.current);
      streamRef.current = null;

      try {
        const result = await requestCameraStream(targetFacing);

        if (!isMountedRef.current || seq !== startSeqRef.current) {
          stopMediaStream(result.stream);
          return;
        }
        if (document.hidden) {
          stopMediaStream(result.stream);
          resumeAfterHiddenRef.current = true;
          setStatus({ kind: "paused-background" });
          return;
        }

        streamRef.current = result.stream;
        try {
          window.sessionStorage.setItem("kb_camera_granted", "1");
        } catch {
          // Ignore private-mode storage errors
        }
        const video = videoRef.current;
        if (video) {
          video.srcObject = result.stream;
          video.muted = true;
          video.playsInline = true;
          await video.play().catch(() => {});
        }

        if (!isMountedRef.current || seq !== startSeqRef.current || document.hidden) {
          stopMediaStream(result.stream);
          if (streamRef.current === result.stream) streamRef.current = null;
          if (isMountedRef.current && document.hidden) {
            resumeAfterHiddenRef.current = true;
            setStatus({ kind: "paused-background" });
          }
          return;
        }

        const multi = await hasMultipleCameras();
        if (!isMountedRef.current || seq !== startSeqRef.current) return;

        setCanFlipCamera(multi);
        updateToolbar({
          facingMode: result.facingMode,
          mirror: result.facingMode === "user",
        });

        setStatus({
          kind: "ready",
          facingMode: result.facingMode,
          width: result.width,
          height: result.height,
          deviceLabel: result.deviceLabel,
        });
        startRenderLoop();
      } catch (err) {
        if (!isMountedRef.current || seq !== startSeqRef.current) return;
        setStatus(mapCameraError(err));
      }
    },
    [cancelCountdown, startRenderLoop, stopRecording, stopRenderLoop, updateToolbar],
  );

  const flipCamera = useCallback(async () => {
    if (status.kind === "requesting") return;
    const current = useStudioStore.getState().toolbar.facingMode;
    await startCamera(current === "user" ? "environment" : "user");
  }, [startCamera, status.kind]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        if (streamRef.current || status.kind === "requesting") {
          resumeAfterHiddenRef.current = true;
          stopCamera();
          setStatus({ kind: "paused-background" });
        }
      } else if (resumeAfterHiddenRef.current) {
        resumeAfterHiddenRef.current = false;
        void startCamera();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [startCamera, status.kind, stopCamera]);

  useEffect(() => {
    isMountedRef.current = true;

    // Auto-start camera immediately if permission was already granted once
    let cancelled = false;
    void (async () => {
      if (document.hidden) return;
      let alreadyGranted = false;
      try {
        if (navigator.permissions?.query) {
          const perm = await navigator.permissions.query({
            name: "camera" as PermissionName,
          });
          alreadyGranted = perm.state === "granted";
        }
      } catch {
        // Safari/Firefox may not support querying "camera" permission
      }
      if (!alreadyGranted) {
        try {
          alreadyGranted =
            window.sessionStorage.getItem("kb_camera_granted") === "1";
        } catch {
          alreadyGranted = false;
        }
      }
      if (!cancelled && alreadyGranted && isMountedRef.current) {
        void startCamera();
      }
    })();

    return () => {
      cancelled = true;
      isMountedRef.current = false;
      startSeqRef.current += 1;
      cancelCountdown();
      stopRenderLoop();
      rendererRef.current?.dispose();
      rendererRef.current = null;
      stopMediaStream(streamRef.current);
      streamRef.current = null;
    };
  }, [cancelCountdown, startCamera, stopRenderLoop]);

  return {
    videoRef,
    canvasRef,
    status,
    engineMode,
    canFlipCamera,
    canRecordVideo: recording.canRecordVideo,
    countdown,
    flashActive,
    isCapturing,
    isRecording: recording.isRecording,
    recordingMs: recording.recordingMs,
    startCamera,
    stopCamera,
    flipCamera,
    triggerCapture,
    cancelCountdown,
    toggleRecording: recording.toggleRecording,
  };
}
