"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RecordedVideoClip } from "../core/studio-types";
import {
  canExportMemoryVideo, exportMemoryVideo, loadMemoryPhotos,
  playMemoryFrames, releaseMemoryPhotos,
} from "../core/stack/memory-video-export";

type Phase = "idle" | "loading" | "preview" | "exporting";
export function useStackMemoryVideo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const taskRef = useRef<AbortController | null>(null);
  const resultRef = useRef<RecordedVideoClip | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [hasPreview, setHasPreview] = useState(false);
  const [clip, setClip] = useState<RecordedVideoClip | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => { setSupported(canExportMemoryVideo()); }, []);
  const revokeResult = useCallback(() => {
    if (resultRef.current) URL.revokeObjectURL(resultRef.current.objectUrl);
    resultRef.current = null;
  }, []);
  const cancel = useCallback(() => {
    const active = taskRef.current;
    taskRef.current = null;
    active?.abort(new DOMException("Cancelled", "AbortError"));
    setPhase("idle"); setProgress(0);
  }, []);
  const reset = useCallback(() => {
    cancel(); revokeResult(); setClip(null); setHasPreview(false); setError(null);
  }, [cancel, revokeResult]);

  useEffect(() => () => {
    taskRef.current?.abort(new DOMException("Closed", "AbortError"));
    taskRef.current = null;
    revokeResult();
  }, [revokeResult]);

  const start = useCallback(async (blobs: readonly Blob[], mode: "preview" | "exporting") => {
    if (taskRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const controller = new AbortController();
    const { signal } = controller;
    taskRef.current = controller;
    revokeResult(); setClip(null); setError(null); setProgress(0); setPhase("loading");
    let photos: HTMLCanvasElement[] = [];
    const report = (n: number) => {
      if (taskRef.current === controller) setProgress(Math.round(n * 100));
    };
    try {
      photos = await loadMemoryPhotos(blobs, signal, report);
      signal.throwIfAborted();
      if (taskRef.current !== controller) return;
      setHasPreview(true); setProgress(0); setPhase(mode);
      if (mode === "preview") await playMemoryFrames(canvas, photos, signal, report);
      else {
        const result = await exportMemoryVideo(canvas, photos, signal, report);
        if (signal.aborted || taskRef.current !== controller) URL.revokeObjectURL(result.objectUrl);
        else { resultRef.current = result; setClip(result); }
      }
    } catch (err) {
      if (taskRef.current === controller && !signal.aborted) {
        setError(err instanceof Error ? err.message : "Chưa hoàn tất video. Hãy thử lại.");
      }
    } finally {
      controller.abort(new DOMException("Finished", "AbortError"));
      releaseMemoryPhotos(photos);
      if (taskRef.current === controller) {
        taskRef.current = null;
        setPhase("idle"); setProgress(0);
      }
    }
  }, [revokeResult]);

  function download() {
    const result = resultRef.current;
    if (!result) return;
    const link = document.createElement("a");
    link.href = result.objectUrl; link.download = result.filename;
    document.body.appendChild(link); link.click(); link.remove();
  }
  return { canvasRef, phase, progress, hasPreview, clip, error, supported, start, reset, cancel, download };
}
