"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createCanvasVideoRecorder,
  isCanvasRecordingSupported,
  type CanvasVideoRecorder,
} from "../core/media-recorder";
import { useStudioStore } from "./useStudioStore";

export function useVideoRecording(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  isCameraReady: boolean,
  onNotice?: (message: string, tone: "info" | "success" | "error") => void,
) {
  const recorderRef = useRef<CanvasVideoRecorder | null>(null);
  const onNoticeRef = useRef(onNotice);
  onNoticeRef.current = onNotice;
  const [canRecordVideo, setCanRecordVideo] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingMs, setRecordingMs] = useState(0);

  const setRecordedClip = useStudioStore((s) => s.setRecordedClip);
  const updateToolbar = useStudioStore((s) => s.updateToolbar);

  useEffect(() => {
    setCanRecordVideo(isCanvasRecordingSupported());
  }, []);

  useEffect(() => {
    if (!isRecording) {
      setRecordingMs(0);
      return;
    }
    const started = Date.now();
    const id = window.setInterval(() => setRecordingMs(Date.now() - started), 250);
    return () => window.clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      recorderRef.current?.dispose();
      recorderRef.current = null;
    };
  }, []);

  const stopRecording = useCallback(async () => {
    const rec = recorderRef.current;
    if (!rec || !rec.isRecording()) {
      setIsRecording(false);
      updateToolbar({ recordVideoEnabled: false });
      return;
    }
    setIsRecording(false);
    updateToolbar({ recordVideoEnabled: false });
    const clip = await rec.stop();
    if (clip) {
      setRecordedClip(clip);
      onNoticeRef.current?.(
        `Đã lưu video hậu trường (${clip.extension.toUpperCase()}) sẵn sàng tải xuống!`,
        "success",
      );
    }
  }, [setRecordedClip, updateToolbar]);

  const toggleRecording = useCallback(async () => {
    if (!isCameraReady || !canvasRef.current) {
      onNoticeRef.current?.("Hãy mở camera trước khi quay video hậu trường.", "info");
      return;
    }
    if (isRecording) {
      await stopRecording();
      return;
    }
    try {
      if (!recorderRef.current) {
        recorderRef.current = createCanvasVideoRecorder(
          canvasRef.current,
          30,
          () => {
            setIsRecording(false);
            updateToolbar({ recordVideoEnabled: false });
            onNoticeRef.current?.("Quay video bị gián đoạn. Hãy thử bật lại.", "error");
          },
        );
      }
      const format = recorderRef.current.start();
      setIsRecording(true);
      updateToolbar({ recordVideoEnabled: true });
      onNoticeRef.current?.(
        `Đang quay video hậu trường (${format.extension.toUpperCase()})...`,
        "info",
      );
    } catch (err) {
      onNoticeRef.current?.(
        err instanceof Error ? err.message : "Không thể bắt đầu quay video.",
        "error",
      );
    }
  }, [canvasRef, isCameraReady, isRecording, stopRecording, updateToolbar]);

  return {
    canRecordVideo,
    isRecording,
    recordingMs,
    stopRecording,
    toggleRecording,
  };
}
