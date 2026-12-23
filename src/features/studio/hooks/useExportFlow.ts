"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { loadBlobAsImage, triggerBlobDownload } from "../core/export-engine";
import { uploadTempExportForQr, type TempQrUploadResult, type QrUploadProgress } from "../core/qr-svg";
import {
  renderStory9x16Canvas,
  STORY_PASTEL_PRESETS,
  type StoryBackgroundMode,
} from "../core/story-renderer";
import { toStoryFilename } from "../core/studio-types";
import { shareOrDownloadFile } from "../core/web-share";

export type QrTransferState =
  | { readonly kind: "idle" }
  | { readonly kind: "uploading"; readonly progress: QrUploadProgress }
  | { readonly kind: "ready"; readonly data: TempQrUploadResult }
  | { readonly kind: "error"; readonly message: string };

interface UseExportFlowParams {
  readonly sourceBlob: Blob | null;
  readonly sourceCanvas?: HTMLCanvasElement | null;
  readonly filename: string;
  readonly videoBlob?: Blob | null;
  readonly videoFilename?: string | null;
  readonly storyActive: boolean;
}

export function useExportFlow({
  sourceBlob,
  sourceCanvas,
  filename,
  videoBlob,
  videoFilename,
  storyActive,
}: UseExportFlowParams) {
  const [storyMode, setStoryMode] = useState<StoryBackgroundMode>("pastel");
  const [storyPastelColor, setStoryPastelColor] = useState<string>(
    STORY_PASTEL_PRESETS[0]!.color,
  );
  const [storyBlob, setStoryBlob] = useState<Blob | null>(null);
  const [storyPreviewUrl, setStoryPreviewUrl] = useState<string | null>(null);
  const [generatingStory, setGeneratingStory] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [qrState, setQrState] = useState<QrTransferState>({ kind: "idle" });

  const qrBlobRef = useRef<Blob | null>(null);
  const qrSourceRef = useRef<Blob | null>(sourceBlob);
  const qrAbortRef = useRef<AbortController | null>(null);

  // Reset cached QR and Story whenever source photo changes
  useEffect(() => {
    if (qrSourceRef.current !== sourceBlob) {
      qrSourceRef.current = sourceBlob;
      qrAbortRef.current?.abort();
      qrAbortRef.current = null;
      qrBlobRef.current = null;
      setQrState({ kind: "idle" });
    }
    setStoryBlob(null);
    setStoryPreviewUrl(null);
  }, [sourceBlob, sourceCanvas]);

  useEffect(() => () => qrAbortRef.current?.abort(), []);

  // Lazily render Story 9:16; clear stale blob/URL immediately on close or mode change
  useEffect(() => {
    if (!storyActive || (!sourceCanvas && !sourceBlob)) {
      setStoryBlob(null);
      setStoryPreviewUrl(null);
      setGeneratingStory(false);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setStoryBlob(null);
    setStoryPreviewUrl(null);
    setGeneratingStory(true);

    const run = async () => {
      try {
        const drawable =
          sourceCanvas ?? (sourceBlob ? await loadBlobAsImage(sourceBlob) : null);
        if (!drawable || cancelled) return;

        const rendered = await renderStory9x16Canvas(drawable, {
          mode: storyMode,
          pastelColor: storyPastelColor,
        });
        if (cancelled) return;

        createdUrl = URL.createObjectURL(rendered.blob);
        setStoryBlob(rendered.blob);
        setStoryPreviewUrl(createdUrl);
      } catch {
        if (!cancelled) {
          setStoryBlob(null);
          setStoryPreviewUrl(null);
        }
      } finally {
        if (!cancelled) setGeneratingStory(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [storyActive, sourceBlob, sourceCanvas, storyMode, storyPastelColor]);

  const downloadHd = useCallback(() => {
    if (!sourceBlob) return;
    triggerBlobDownload(sourceBlob, filename);
    kittyToast.success({
      id: "export-hd-saved",
      title: "Đã tải ảnh HD",
      description: filename,
    });
  }, [filename, sourceBlob]);

  const downloadStory = useCallback(async () => {
    if (!storyBlob) return;
    const storyFilename = toStoryFilename(filename);
    triggerBlobDownload(storyBlob, storyFilename);
    kittyToast.success({
      id: "export-story-saved",
      title: "Đã tải Story 9:16",
      description: storyFilename,
    });
  }, [filename, storyBlob]);

  const downloadVideo = useCallback(() => {
    if (!videoBlob || !videoFilename) return;
    triggerBlobDownload(videoBlob, videoFilename);
    kittyToast.success({
      id: "export-video-saved",
      title: "Đã tải video",
      description: videoFilename,
    });
  }, [videoBlob, videoFilename]);

  const shareFile = useCallback(
    async (kind: "hd" | "story") => {
      if (sharing) return;
      const targetBlob = kind === "story" ? storyBlob : sourceBlob;
      if (!targetBlob) return;

      const targetFilename =
        kind === "story" ? toStoryFilename(filename) : filename;

      setSharing(true);
      try {
        const res = await shareOrDownloadFile({
          blob: targetBlob,
          filename: targetFilename,
          title: "Ảnh KittyBooth siêu xinh",
          text: "Vừa chụp photobooth bằng KittyBooth!",
        });
        if (res.method === "web-share") {
          kittyToast.success({ id: "export-shared", title: "Đã mở bảng chia sẻ thành công" });
        } else if (res.method === "download") {
          kittyToast.info({
            id: "export-share-fallback",
            title: "Trình duyệt chưa hỗ trợ chia sẻ trực tiếp",
            description: `Đã tự động tải ảnh ${filename} về máy cho bạn.`,
          });
        }
      } finally {
        setSharing(false);
      }
    },
    [filename, sharing, sourceBlob, storyBlob],
  );

  const generateQr = useCallback(async () => {
    if (!sourceBlob) { setQrState({ kind: "error", message: "Ảnh chưa sẵn sàng. Vui lòng xuất ảnh và thử lại." }); return; }
    if (qrAbortRef.current) return;
    if (qrState.kind === "ready" && qrBlobRef.current === sourceBlob) return;

    const controller = new AbortController();
    qrAbortRef.current = controller;
    setQrState({ kind: "uploading", progress: { stage: "preparing", percent: 0 } });

    try {
      const data = await uploadTempExportForQr(sourceBlob, filename, controller.signal, (progress) => {
        if (!controller.signal.aborted && qrAbortRef.current === controller) setQrState({ kind: "uploading", progress });
      });
      if (controller.signal.aborted) return;
      qrBlobRef.current = sourceBlob;
      setQrState({ kind: "ready", data });
    } catch (err) {
      if (controller.signal.aborted) return;
      setQrState({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Không thể tạo mã QR lúc này. Vui lòng thử lại.",
      });
    } finally {
      if (qrAbortRef.current === controller) qrAbortRef.current = null;
    }
  }, [filename, qrState.kind, sourceBlob]);

  const cancelQr = useCallback(() => {
    if (!qrAbortRef.current) return;
    qrAbortRef.current.abort();
    qrAbortRef.current = null;
    setQrState({ kind: "idle" });
  }, []);

  const copyQrLink = useCallback(async (): Promise<boolean> => {
    if (qrState.kind !== "ready") return false;
    const url = qrState.data.url;
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      ok = legacyCopy(url);
    }
    if (ok) {
      kittyToast.success({ id: "qr-link-copied", title: "Đã sao chép đường link ảnh 24h" });
    } else {
      kittyToast.info({ id: "qr-link-manual", title: "Hãy nhấn giữ đường link để sao chép" });
    }
    return ok;
  }, [qrState]);

  return {
    storyMode,
    setStoryMode,
    storyPastelColor,
    setStoryPastelColor,
    storyBlob,
    storyPreviewUrl,
    generatingStory,
    sharing,
    qrState,
    downloadHd,
    downloadStory,
    downloadVideo,
    shareHd: () => shareFile("hd"),
    shareStory: () => shareFile("story"),
    generateQr,
    cancelQr,
    copyQrLink,
  };
}

/** Fallback when the async Clipboard API is blocked (insecure origin / permissions). */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
