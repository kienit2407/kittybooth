"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import type { StudioFrame } from "../core/studio-types";
import { createUploadedShot } from "../core/upload-photo";

import { useStudioStore } from "./useStudioStore";

export function useShotFiles() {
  const [uploading, setUploading] = useState(false);
  const importing = useRef(false);
  useEffect(() => () => { importing.current = false; }, []);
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
        description: `${frame.slotCount} ô chụp`,
      });
    },
    [syncFrameQueryParam],
  );

  const handleTriggerUpload = useCallback((slotIndex?: number) => {
    uploadTargetSlotRef.current = typeof slotIndex === "number" ? slotIndex : null;
    const input = fileInputRef.current;
    if (!input) return;
    const state = useStudioStore.getState();
    const target = state.getTargetShotCount();
    const filled = state.shots.filter((s) => s.slotIndex < target).length;
    const remaining = Math.max(0, target - filled);
    // Allow multi-select only when uploading into general pool with >1 empty slots remaining
    input.multiple = typeof slotIndex !== "number" && state.retakeSlotIndex === null && remaining > 1;
    input.click();
  }, []);

  const handleFilesSelected = useCallback(async (files: readonly File[] | null) => {
    if (!files?.length || importing.current) return;
    importing.current = true;
    setUploading(true);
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
        const latest = useStudioStore.getState();
        const oldId = storeState.shots.find(s => s.slotIndex === slotIdx)?.id;
        if (!importing.current || latest.shots.find(s => s.slotIndex === slotIdx)?.id !== oldId) {
          latest.revokeDetachedShot(shot);
          break;
        }
        latest.commitShot(shot);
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

    if (!importing.current) return;
    importing.current = false;
    setUploading(false);
    uploadTargetSlotRef.current = null;

    if (added > 0 && skippedOverflow > 0) {
      kittyToast.warning({
        id: "upload-shot-partial",
        title: `Đã thêm ${added} ảnh • bỏ qua ${skippedOverflow} ảnh dư`,
        description: "Các ô chụp đã đầy. Xóa bớt hoặc bật chụp thêm để thêm.",
      });
    } else if (skippedOverflow > 0) {
      kittyToast.info({
        id: "upload-shot-full",
        title: "Tất cả các ô ảnh đã đầy",
        description: "Hãy chọn chụp lại / xóa một ô hoặc bật chụp thêm.",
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
    syncFrameQueryParam,
    handleSelectFrame,
    handleTriggerUpload,
    handleFilesSelected,
    handleDeleteShot,
    uploading,
    handleDownloadClip,
  };
}
