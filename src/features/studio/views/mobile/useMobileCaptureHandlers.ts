"use client";

import { useCallback, useEffect, useRef } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import type { StudioFrame } from "../../core/studio-types";
import { createUploadedShot } from "../../core/upload-photo";
import type { UseCameraCaptureResult } from "../../hooks/useCameraCapture";
import { useStudioStore } from "../../hooks/useStudioStore";

export function useMobileCaptureHandlers(camera: UseCameraCaptureResult) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetSlotRef = useRef<number | null>(null);
  const pendingRevokeTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = pendingRevokeTimersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, []);

  const syncFrameQueryParam = useCallback((frame: StudioFrame | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (frame) {
      url.searchParams.set("frameId", String(frame.id));
    } else {
      url.searchParams.delete("frameId");
    }
    window.history.replaceState(null, "", url.toString());
  }, []);

  const handleSelectFrame = useCallback(
    (frame: StudioFrame) => {
      useStudioStore.getState().setActiveFrame(frame, true);
      syncFrameQueryParam(frame);
      kittyToast.info({
        id: "frame-picked",
        title: `Đã chọn khung ${frame.name}`,
        description: `${frame.slotCount} ô chụp • Ghost Overlay đã sẵn sàng.`,
      });
    },
    [syncFrameQueryParam],
  );

  const handleTriggerUpload = useCallback((slotIndex?: number) => {
    uploadTargetSlotRef.current = typeof slotIndex === "number" ? slotIndex : null;
    fileInputRef.current?.click();
  }, []);

  const handleFilesSelected = useCallback(async (files: readonly File[] | null) => {
    if (!files || files.length === 0) return;
    let added = 0;
    let skippedOverflow = 0;

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file) continue;

      const storeState = useStudioStore.getState();
      const explicitSlot =
        i === 0 && uploadTargetSlotRef.current !== null
          ? uploadTargetSlotRef.current
          : i === 0 && storeState.retakeSlotIndex !== null
            ? storeState.retakeSlotIndex
            : null;
      const slotIdx = explicitSlot ?? storeState.getFirstEmptySlotIndex();

      if (slotIdx === null) {
        skippedOverflow += files.length - i;
        break;
      }

      try {
        const shot = await createUploadedShot(file, slotIdx);
        useStudioStore.getState().commitShot(shot);
        added += 1;
      } catch (err) {
        kittyToast.error({
          id: "upload-shot-err",
          title: "Không thể thêm ảnh này",
          description:
            err instanceof Error
              ? err.message
              : "Vui lòng chọn tệp JPG/PNG hợp lệ.",
        });
      }
    }

    uploadTargetSlotRef.current = null;

    if (added > 0 && skippedOverflow > 0) {
      kittyToast.warning({
        id: "upload-shot-partial",
        title: `Đã thêm ${added} ảnh • bỏ qua ${skippedOverflow} ảnh dư`,
        description: "Các ô chụp đã đầy. Xóa bớt hoặc bật Shoot Extra để thêm.",
      });
    } else if (added > 0) {
      kittyToast.success({
        id: "upload-shot-ok",
        title:
          added === 1
            ? "Đã thêm 1 ảnh từ thư viện"
            : `Đã thêm ${added} ảnh từ thư viện`,
        description: "Mix Mode: Bạn có thể kết hợp tự do với ảnh chụp camera.",
      });
    } else if (skippedOverflow > 0) {
      kittyToast.info({
        id: "upload-shot-full",
        title: "Tất cả các ô ảnh đã đầy",
        description: "Hãy chọn chụp lại / xóa một ô hoặc bật Shoot Extra.",
      });
    }
  }, []);

  const handleDeleteShot = useCallback((shotId: string) => {
    const removed = useStudioStore
      .getState()
      .removeShot(shotId, { deferRevoke: true });
    if (!removed) return;

    const existingTimer = pendingRevokeTimersRef.current.get(removed.id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
    }

    kittyToast.info({
      id: `undo-shot-${removed.id}`,
      title: `Đã xóa ảnh ở ô #${removed.slotIndex + 1}`,
      duration: 5000,
      action: {
        label: "Hoàn tác",
        onClick: () => {
          const pending = pendingRevokeTimersRef.current.get(removed.id);
          if (pending !== undefined) {
            window.clearTimeout(pending);
            pendingRevokeTimersRef.current.delete(removed.id);
          }
          useStudioStore.getState().restoreShot(removed);
        },
      },
    });

    const timerId = window.setTimeout(() => {
      pendingRevokeTimersRef.current.delete(removed.id);
      useStudioStore.getState().revokeDetachedShot(removed);
    }, 5600);
    pendingRevokeTimersRef.current.set(removed.id, timerId);
  }, []);

  const handleShutterPress = useCallback(
    (activeSlotIndex: number) => {
      if (camera.status.kind !== "ready") {
        void camera.startCamera();
        return;
      }
      void camera.triggerCapture(activeSlotIndex);
    },
    [camera],
  );

  const handleDownloadClip = useCallback(() => {
    const clip = useStudioStore.getState().recordedClip;
    if (!clip) return;
    const anchor = document.createElement("a");
    anchor.href = clip.objectUrl;
    anchor.download = clip.filename;
    anchor.click();
    kittyToast.success({
      id: "download-clip",
      title: `Đang tải ${clip.filename}`,
    });
  }, []);

  return {
    fileInputRef,
    handleSelectFrame,
    handleTriggerUpload,
    handleFilesSelected,
    handleDeleteShot,
    handleShutterPress,
    handleDownloadClip,
  };
}
