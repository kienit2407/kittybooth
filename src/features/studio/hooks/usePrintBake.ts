"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  canPrintEditorSession,
  createThumbnailBlob,
  releaseCanvasMemory,
  renderHdExportCanvas,
  type RenderedExportAsset,
} from "../core/export-engine";
import { createCaptureId } from "../core/gallery-db";
import type { RecordedVideoClip, StudioFrame } from "../core/studio-types";
import type { EditorAssetsState } from "./useEditorAssets";
import { useEditorStore } from "./useEditorStore";
import { saveCaptureAndNotify } from "./useLocalGallery";
import { markStudioDraftPrinted } from "./useStudioDraftPersistence";
import { useStudioStore } from "./useStudioStore";

interface UsePrintBakeParams {
  open: boolean;
  activeFrame: StudioFrame | null;
  assets: EditorAssetsState;
  recordedClip: RecordedVideoClip | null;
}

export function usePrintBake({
  open,
  activeFrame,
  assets,
  recordedClip,
}: UsePrintBakeParams) {
  const [rendered, setRendered] = useState<RenderedExportAsset | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [bakeError, setBakeError] = useState<string | null>(null);
  const [savedToGallery, setSavedToGallery] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const editor = useEditorStore();
  const hasBakedThisOpenRef = useRef(false);
  const activeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const latestInputsRef = useRef({
    activeFrame,
    assets,
    editor,
    recordedClip,
  });
  latestInputsRef.current = { activeFrame, assets, editor, recordedClip };

  const releaseResources = useCallback(() => {
    releaseCanvasMemory(activeCanvasRef.current);
    activeCanvasRef.current = null;
    if (previewUrlRef.current) {
      try {
        URL.revokeObjectURL(previewUrlRef.current);
      } catch {
        // Ignore revoke errors
      }
      previewUrlRef.current = null;
    }
  }, []);

  // Always release HD canvas GPU store & preview ObjectURL on unmount
  useEffect(() => releaseResources, [releaseResources]);

  const retryBake = useCallback(() => {
    hasBakedThisOpenRef.current = false;
    setRetryToken((n) => n + 1);
  }, []);

  const activeFrameId = activeFrame?.id ?? null;

  useEffect(() => {
    if (!open) {
      hasBakedThisOpenRef.current = false;
      releaseResources();
      setRendered(null);
      setPreviewUrl(null);
      setRendering(false);
      setBakeError(null);
      setSavedToGallery(false);
      return;
    }

    if (!activeFrameId) {
      setBakeError("Chưa chọn khung ảnh để in.");
      setRendering(false);
      return;
    }

    if (assets.frameLoading || assets.faceArBusy) {
      setRendering(true);
      setBakeError(null);
      return;
    }

    if (assets.frameCorsError || !assets.frameImage) {
      setRendering(false);
      setBakeError("Ảnh khung chưa sẵn sàng hoặc bị chặn tải. Vui lòng thử tải lại.");
      return;
    }

    const currentShots = useStudioStore.getState().shots;
    if (
      !canPrintEditorSession({
        activeFrame: latestInputsRef.current.activeFrame,
        frameImage: assets.frameImage,
        frameLoading: assets.frameLoading,
        frameCorsError: assets.frameCorsError,
        shots: currentShots,
        slotAssignments: latestInputsRef.current.editor.slotAssignments,
      })
    ) {
      setRendering(false);
      setBakeError("Cần có khung ảnh hợp lệ và ít nhất 1 ảnh chụp trước khi in.");
      return;
    }

    if (hasBakedThisOpenRef.current) return;
    hasBakedThisOpenRef.current = true;

    let cancelled = false;
    let committed = false;
    setRendering(true);
    setBakeError(null);
    setSavedToGallery(false);

    const run = async () => {
      const snap = latestInputsRef.current;
      if (!snap.activeFrame) {
        hasBakedThisOpenRef.current = false;
        setRendering(false);
        setBakeError("Chưa chọn khung ảnh để in.");
        return;
      }

      try {
        if (
          snap.editor.textLayers.length > 0 &&
          typeof document !== "undefined" &&
          document.fonts
        ) {
          await document.fonts.ready;
          if (cancelled) return;
        }

        const asset = await renderHdExportCanvas({
          frame: snap.activeFrame,
          frameImage: snap.assets.frameImage,
          slotAssignments: snap.editor.slotAssignments,
          slotTransforms: snap.editor.slotTransforms,
          shotImagesById: snap.assets.shotImagesById,
          basicBg: snap.editor.basicBg,
          filterId: snap.editor.activeFilterId,
          filterIntensity: snap.editor.filterIntensity,
          dateStamp: snap.editor.dateStamp,
          textLayers: snap.editor.textLayers,
          stickerLayers: snap.editor.stickerLayers,
          stickerImagesByUrl: snap.assets.stickerImagesByUrl,
          resolveFont: snap.assets.resolveCanvasFont,
        });

        if (cancelled) {
          releaseCanvasMemory(asset.canvas);
          return;
        }

        releaseResources();
        const createdUrl = URL.createObjectURL(asset.blob);
        activeCanvasRef.current = asset.canvas;
        previewUrlRef.current = createdUrl;
        committed = true;

        setRendered(asset);
        setPreviewUrl(createdUrl);
        setRendering(false);

        try {
          const thumbnailBlob = await createThumbnailBlob(asset.canvas);
          if (cancelled) return;
          await saveCaptureAndNotify({
            id: createCaptureId(),
            createdAt: Date.now(),
            filename: asset.filename,
            frameName: snap.activeFrame.name,
            frameId: snap.activeFrame.id,
            imageBlob: asset.blob,
            thumbnailBlob,
            ...(snap.recordedClip
              ? {
                  videoBlob: snap.recordedClip.blob,
                  videoFilename: snap.recordedClip.filename,
                }
              : {}),
            width: asset.width,
            height: asset.height,
          });
          if (!cancelled) {
            setSavedToGallery(true);
            markStudioDraftPrinted();
          }
        } catch (saveErr) {
          if (!cancelled) {
            kittyToast.warning({
              id: "auto-save-gallery-warn",
              title: "Chưa lưu tự động được vào Ảnh đã chụp",
              description:
                saveErr instanceof Error
                  ? saveErr.message
                  : "Bạn vẫn có thể tải ảnh HD trực tiếp.",
            });
          }
        }
      } catch {
        if (!cancelled) {
          hasBakedThisOpenRef.current = false;
          setRendered(null);
          setPreviewUrl(null);
          setRendering(false);
          setBakeError("Không thể dựng ảnh HD lúc này. Vui lòng thử lại.");
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      if (!committed) {
        hasBakedThisOpenRef.current = false;
      }
    };
  }, [
    open,
    activeFrameId,
    assets.frameLoading,
    assets.faceArBusy,
    assets.frameCorsError,
    assets.frameImage,
    retryToken,
    releaseResources,
  ]);

  return {
    rendered,
    previewUrl,
    rendering,
    bakeError,
    savedToGallery,
    retryBake,
  };
}
