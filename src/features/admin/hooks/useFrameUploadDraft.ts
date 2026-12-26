"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { validateFrameFile, type FrameUploadDraft } from "../core/frame-upload-draft";
import { inspectPngAndCreateThumb } from "../core/image-upload";

/** Local-only selection. A generation token invalidates late decode results after close. */
export function useFrameUploadDraft() {
  const [draft, setDraft] = useState<FrameUploadDraft | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const inspectingRef = useRef(false);
  const previewRef = useRef<string | null>(null);

  const releasePreview = useCallback(() => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
  }, []);

  const reset = useCallback(() => {
    generation.current += 1;
    inspectingRef.current = false;
    releasePreview();
    setDraft(null);
    setPreviewUrl(null);
    setInspecting(false);
    setError(null);
  }, [releasePreview]);

  useEffect(() => () => {
    generation.current += 1;
    inspectingRef.current = false;
    releasePreview();
  }, [releasePreview]);

  const select = useCallback(async (file: File): Promise<FrameUploadDraft | null> => {
    if (inspectingRef.current) return null;
    const invalid = validateFrameFile(file);
    if (invalid) { setError(invalid); return null; }
    const request = ++generation.current;
    inspectingRef.current = true;
    setInspecting(true);
    setError(null);
    try {
      const meta = await inspectPngAndCreateThumb(file);
      if (generation.current !== request) return null;
      if (meta.width > 12000 || meta.height > 12000) throw new Error("Khung PNG tối đa 12000×12000px.");
      const nextUrl = URL.createObjectURL(meta.thumbnailBlob);
      releasePreview();
      previewRef.current = nextUrl;
      const next = { file, meta };
      setDraft(next);
      setPreviewUrl(nextUrl);
      return next;
    } catch (err) {
      if (generation.current === request) {
        setError(err instanceof Error ? err.message : "Không thể đọc khung PNG đã chọn.");
      }
      return null;
    } finally {
      if (generation.current === request) {
        inspectingRef.current = false;
        setInspecting(false);
      }
    }
  }, [releasePreview]);

  return { draft, previewUrl, inspecting, inspectingRef, error, select, reset };
}
