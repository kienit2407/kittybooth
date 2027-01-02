"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { readCameraPreference, type CameraPreference, type CameraSource } from "../core/camera-source";
import { useCameraSources } from "./useCameraSources";
import { CaptureAudioEngine } from "../core/capture-audio";
import {
  CAMERA_SOURCE_TIMEOUT_MS,
  mapCameraError,
  requestCameraStream,
  stopMediaStream,
  waitForCameraOperation,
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
import type { Face3dAccessoryRenderer } from "../core/face-3d-renderer";
import {
  resolveActiveAccessoriesForConfig,
  resolveActiveEffectForConfig,
} from "../core/face-ar-processor";
import { hasActiveFaceAr } from "../core/face-ar-types";
import type { DetectedFaceData } from "../core/face-landmarker";
import { useCountdownTrigger } from "./useCountdownTrigger";
import { useFaceArCatalogStore } from "./useFaceArCatalog";
import { useStudioStore } from "./useStudioStore";
import { useVideoRecording } from "./useVideoRecording";

export interface UseCameraCaptureResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  status: CameraStatus;
  engineMode: BeautyEngineMode;
  canFlipCamera: boolean;
  cameraSources: readonly CameraSource[];
  cameraSourcesLoaded: boolean;
  cameraSourcesError: boolean;
  cameraPreference: CameraPreference | null;
  activeCamera: CameraPreference | null;
  cameraPreferenceStorageError: boolean;
  selectCameraSource: (deviceId: string | null) => Promise<boolean>;
  cancelCameraRequest: () => void;
  refreshCameraSources: () => Promise<CameraSource[] | null>;
  canRecordVideo: boolean;
  countdown: number | null;
  flashActive: boolean;
  isCapturing: boolean;
  isRecording: boolean;
  recordingMs: number;
  startCamera: (overrideFacing?: CameraFacingMode) => Promise<boolean>;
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
  const ar3dRef = useRef<Face3dAccessoryRenderer | null>(null);
  const ar3dLoadingRef = useRef(false);
  const arFacesRef = useRef<DetectedFaceData[]>([]);
  const arSmoothFacesRef = useRef<DetectedFaceData[]>([]);
  const arLastFaceHitRef = useRef(0);
  const arDetectBusyRef = useRef(false);
  const arLastDetectTsRef = useRef(0);
  const audioRef = useRef<CaptureAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  const startSeqRef = useRef(0);
  const resumeAfterHiddenRef = useRef(false);
  const detachTrackEndedRef = useRef<(() => void) | null>(null);
  const lostHandlerRef = useRef<((stream: MediaStream) => void) | null>(null);
  const sourceSwitchingRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  const source = useCameraSources();
  const { refresh: refreshCameraSources, choose: chooseCamera, connected, resolve,
    activeRef, sourcesRef, preferenceRef } = source;

  const [status, setStatus] = useState<CameraStatus>({ kind: "pre-prompt" });
  const [engineMode, setEngineMode] = useState<BeautyEngineMode>("webgl");
  const statusRef = useRef(status);
  statusRef.current = status;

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

  const captureBusyRef = useRef(false);
  captureBusyRef.current = isCapturing || recording.isRecording;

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
    const tick = (nowMs: number) => {
      if (!isMountedRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        if (!rendererRef.current) {
          rendererRef.current = new BeautyCanvasRenderer(canvas);
          setEngineMode(rendererRef.current.mode);
        }
        const { beauty, toolbar, faceAr } = useStudioStore.getState();
        const arActive = hasActiveFaceAr(faceAr);

        if (!arActive) {
          if (arFacesRef.current.length > 0) arFacesRef.current = [];
          if (arSmoothFacesRef.current.length > 0) arSmoothFacesRef.current = [];
          rendererRef.current.render(video, beauty, toolbar.mirror);
        } else {
          const catalog = useFaceArCatalogStore.getState();
          if (!catalog.loaded && !catalog.loading) {
            void catalog.ensureLoaded();
          }

          const activeEffect = resolveActiveEffectForConfig(faceAr, catalog.effects);
          const activeAccessories = resolveActiveAccessoriesForConfig(
            faceAr,
            catalog.accessories,
          );

          if (
            catalog.loaded &&
            !arDetectBusyRef.current &&
            nowMs - arLastDetectTsRef.current >= 28
          ) {
            arDetectBusyRef.current = true;
            arLastDetectTsRef.current = nowMs;
            void import("../core/face-landmarker")
              .then((m) => m.detectVideoFaces(video, performance.now()))
              .then((faces) => {
                if (!isMountedRef.current) return;
                if (faces.length > 0) {
                  arLastFaceHitRef.current = performance.now();
                  arFacesRef.current = faces;
                } else if (performance.now() - arLastFaceHitRef.current > 160) {
                  arFacesRef.current = [];
                }
              })
              .catch(() => {})
              .finally(() => {
                arDetectBusyRef.current = false;
              });
          }

          let arOverlay: HTMLCanvasElement | null = null;
          if (activeAccessories.length > 0) {
            if (!ar3dRef.current && !ar3dLoadingRef.current) {
              ar3dLoadingRef.current = true;
              void import("../core/face-3d-renderer")
                .then(async ({ Face3dAccessoryRenderer: Cls }) => {
                  if (!isMountedRef.current) return;
                  const inst = new Cls();
                  await inst.ensureInitialized();
                  if (!isMountedRef.current) {
                    inst.dispose();
                    return;
                  }
                  ar3dRef.current = inst;
                })
                .catch(() => {})
                .finally(() => {
                  ar3dLoadingRef.current = false;
                });
            } else if (ar3dRef.current && arFacesRef.current.length > 0) {
              arOverlay = ar3dRef.current.render(
                video.videoWidth,
                video.videoHeight,
                arFacesRef.current,
                activeAccessories,
                true,
              );
            }
          }

          const rawFaces = arFacesRef.current;
          const prevSmooth = arSmoothFacesRef.current;
          const smoothedFaces: DetectedFaceData[] = rawFaces.map((face, idx) => {
            const prev = prevSmooth[idx];
            if (!prev) return face;
            const a = face.anchors;
            const p = prev.anchors;
            const dx = Math.hypot(
              a.nose[0] - p.nose[0],
              a.nose[1] - p.nose[1],
            );
            const alpha = dx < 0.0025 ? 0.14 : dx > 0.025 ? 0.7 : 0.28;
            const mix = (oldV: number, newV: number) => oldV + (newV - oldV) * alpha;
            return {
              ...face,
              anchors: {
                leftEye: [mix(p.leftEye[0], a.leftEye[0]), mix(p.leftEye[1], a.leftEye[1])],
                rightEye: [mix(p.rightEye[0], a.rightEye[0]), mix(p.rightEye[1], a.rightEye[1])],
                nose: [mix(p.nose[0], a.nose[0]), mix(p.nose[1], a.nose[1])],
                mouth: [mix(p.mouth[0], a.mouth[0]), mix(p.mouth[1], a.mouth[1])],
                faceCenter: [mix(p.faceCenter[0], a.faceCenter[0]), mix(p.faceCenter[1], a.faceCenter[1])],
                faceRadiusX: mix(p.faceRadiusX, a.faceRadiusX),
                faceRadiusY: mix(p.faceRadiusY, a.faceRadiusY),
              },
            };
          });
          arSmoothFacesRef.current = smoothedFaces;

          rendererRef.current.render(
            video,
            beauty,
            toolbar.mirror,
            activeEffect
              ? {
                  warpParams: activeEffect.shaderParams,
                  warpIntensity: faceAr.effectIntensity,
                  faces: smoothedFaces,
                  timeSec: nowMs * 0.001,
                }
              : null,
            arOverlay,
          );
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopRenderLoop]);

  const releaseStream = useCallback(() => {
    detachTrackEndedRef.current?.();
    detachTrackEndedRef.current = null;
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    connected(null);
  }, [connected]);

  const stopCamera = useCallback(() => {
    startSeqRef.current += 1;
    requestRef.current?.abort(new DOMException("Camera request cancelled", "AbortError"));
    requestRef.current = null;
    cancelCountdown();
    stopRenderLoop();
    void stopRecording().catch(() => kittyToast.error({ id: "camera-video-stop", title: "Không thể hoàn tất video hậu trường" }));
    releaseStream();
    sourceSwitchingRef.current = false;
  }, [cancelCountdown, stopRecording, stopRenderLoop, releaseStream]);

  const cancelCameraRequest = useCallback(() => {
    if (!sourceSwitchingRef.current || captureBusyRef.current) return;
    resumeAfterHiddenRef.current = false;
    stopCamera();
    // A failed/cancelled selection was never saved. Restore the previous
    // remembered source rather than making the abandoned device the default.
    chooseCamera(readCameraPreference());
    setStatus({ kind: "pre-prompt" });
  }, [chooseCamera, stopCamera]);

  lostHandlerRef.current = (stream: MediaStream) => {
    if (!isMountedRef.current || stream !== streamRef.current) return;
    const label = activeRef.current?.label || "Camera";
    // Never switch to a different device on hot unplug; stop capture/recording, keep committed shots.
    resumeAfterHiddenRef.current = false;
    stopCamera();
    setStatus({
      kind: "error", code: "not-found", title: "Camera đã ngắt kết nối",
      message: `${label} không còn kết nối. Ảnh đã chụp vẫn được giữ lại.`,
      recoverySteps: ["Cắm lại thiết bị rồi nhấn Thử mở lại.", "Hoặc mở chọn nguồn camera và chọn thiết bị khác."],
      canRetry: true,
    });
    kittyToast.error({
      id: "camera-disconnected", title: "Camera đã ngắt kết nối",
      description: "Đã dừng chụp/quay. Ảnh đã chụp vẫn được giữ lại.",
    });
    void refreshCameraSources();
  };

  const startCamera = useCallback(
    async (overrideFacing?: CameraFacingMode, exactChoice?: CameraPreference, explicit = false) => {
      if (sourceSwitchingRef.current || captureBusyRef.current || document.hidden) return false;
      sourceSwitchingRef.current = true;
      const seq = ++startSeqRef.current;
      const request = new AbortController();
      requestRef.current = request;
      const { signal } = request;
      const selected = exactChoice ?? (!overrideFacing ? preferenceRef.current : null);
      const sourceLabel = explicit || selected ? selected?.label || "Camera mặc định" : undefined;
      const timeout = sourceLabel ? window.setTimeout(() => {
        request.abort(new DOMException("Camera source timed out", "TimeoutError"));
      }, CAMERA_SOURCE_TIMEOUT_MS) : undefined;
      const targetFacing =
        overrideFacing ?? useStudioStore.getState().toolbar.facingMode;
      // An explicit front/back flip returns to facing mode. Device selection stays exact.
      if (overrideFacing) chooseCamera(null, true);
      setStatus({ kind: "requesting", sourceLabel });
      cancelCountdown();
      try {
        await waitForCameraOperation(stopRecording, signal);
        if (!isMountedRef.current || seq !== startSeqRef.current) return false;
        stopRenderLoop();
        releaseStream();
        const desired = exactChoice ?? await waitForCameraOperation(resolve, signal);
        if (!isMountedRef.current || seq !== startSeqRef.current) return false;
        const result = await requestCameraStream(targetFacing, desired?.deviceId, signal);

        if (!isMountedRef.current || seq !== startSeqRef.current) {
          stopMediaStream(result.stream);
          return false;
        }
        if (document.hidden) {
          stopMediaStream(result.stream);
          resumeAfterHiddenRef.current = true;
          setStatus({ kind: "paused-background" });
          return false;
        }

        streamRef.current = result.stream;
        const track = result.stream.getVideoTracks()[0];
        const handleEnded = () => lostHandlerRef.current?.(result.stream);
        track?.addEventListener("ended", handleEnded);
        detachTrackEndedRef.current = () => track?.removeEventListener("ended", handleEnded);
        connected({ deviceId: result.deviceId, label: result.deviceLabel });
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
          await waitForCameraOperation(() => video.play().catch(() => {}), signal);
        }

        if (!isMountedRef.current || seq !== startSeqRef.current || document.hidden) {
          if (streamRef.current === result.stream) releaseStream();
          else stopMediaStream(result.stream);
          if (isMountedRef.current && document.hidden) {
            resumeAfterHiddenRef.current = true;
            setStatus({ kind: "paused-background" });
          }
          return false;
        }

        await waitForCameraOperation(refreshCameraSources, signal);
        if (!isMountedRef.current || seq !== startSeqRef.current) return false;
        if (track?.readyState === "ended") {
          lostHandlerRef.current?.(result.stream);
          return false;
        }
        if (desired) chooseCamera({ deviceId: result.deviceId, label: track?.label || desired.label }, true);
        updateToolbar({
          facingMode: result.facingMode,
          ...(!desired ? { mirror: result.facingMode === "user" } : {}),
        });

        setStatus({
          kind: "ready",
          facingMode: result.facingMode,
          width: result.width,
          height: result.height,
          deviceLabel: result.deviceLabel,
        });
        startRenderLoop();
        return true;
      } catch (err) {
        if (!isMountedRef.current || seq !== startSeqRef.current) return false;
        releaseStream();
        setStatus(mapCameraError(err));
        void refreshCameraSources();
        return false;
      } finally {
        window.clearTimeout(timeout);
        if (requestRef.current === request) requestRef.current = null;
        if (seq === startSeqRef.current) sourceSwitchingRef.current = false;
      }
    },
    [cancelCountdown, startRenderLoop, stopRecording, stopRenderLoop, updateToolbar,
      chooseCamera, connected, preferenceRef, refreshCameraSources, releaseStream, resolve],
  );

  const flipCamera = useCallback(async () => {
    if (sourceSwitchingRef.current || captureBusyRef.current) return;
    const current = useStudioStore.getState().toolbar.facingMode;
    await startCamera(current === "user" ? "environment" : "user");
  }, [startCamera]);

  const selectCameraSource = useCallback(async (deviceId: string | null) => {
    if (sourceSwitchingRef.current || captureBusyRef.current || document.hidden) return false;
    if (deviceId === null) {
      chooseCamera(null, true);
      return startCamera(undefined, undefined, true);
    }
    const item = source.sources.find(s => s.deviceId === deviceId);
    if (!item) return false;
    if (statusRef.current.kind === "ready" && activeRef.current?.deviceId === deviceId) {
      chooseCamera({ deviceId, label: activeRef.current.label || item.label }, true);
      return true;
    }
    chooseCamera(item);
    return startCamera(undefined, item, true);
  }, [activeRef, chooseCamera, startCamera, source.sources]);

  useEffect(() => {
    const media = navigator.mediaDevices;
    if (!media?.addEventListener) return;
    let version = 0;
    const changed = async () => {
      const token = ++version;
      const stream = streamRef.current;
      const activeId = activeRef.current?.deviceId;
      const wasListed = sourcesRef.current.some(s => s.deviceId === activeId);
      const list = await refreshCameraSources();
      if (token !== version || !stream || stream !== streamRef.current) return;
      const ended = stream.getVideoTracks().every(track => track.readyState === "ended");
      if (ended || (wasListed && list && !list.some(s => s.deviceId === activeId))) {
        lostHandlerRef.current?.(stream);
      }
    };
    media.addEventListener("devicechange", changed);
    return () => { version++; media.removeEventListener("devicechange", changed); };
  }, [activeRef, refreshCameraSources, sourcesRef]);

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
      requestRef.current?.abort(new DOMException("Camera request cancelled", "AbortError"));
      requestRef.current = null;
      cancelCountdown();
      stopRenderLoop();
      rendererRef.current?.dispose();
      rendererRef.current = null;
      ar3dRef.current?.dispose();
      ar3dRef.current = null;
      detachTrackEndedRef.current?.();
      detachTrackEndedRef.current = null;
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      sourceSwitchingRef.current = false;
    };
  }, [cancelCountdown, startCamera, stopRenderLoop]);

  return {
    videoRef,
    canvasRef,
    status,
    engineMode,
    canFlipCamera: source.sources.length > 1,
    cameraSources: source.sources,
    cameraSourcesLoaded: source.loaded,
    cameraSourcesError: source.listError,
    cameraPreference: source.preference,
    activeCamera: source.active,
    cameraPreferenceStorageError: source.storageError,
    selectCameraSource,
    cancelCameraRequest,
    refreshCameraSources,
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
