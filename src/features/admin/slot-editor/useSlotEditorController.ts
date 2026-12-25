"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { AdminApiError, adminFetchJson } from "@/features/admin/core/api-client";
import {
  createDefaultSlot,
  reindexSlots,
  reorderSlots,
  updateSlotField,
} from "@/features/admin/core/slot-math";
import type { AdminFrameItem } from "@/features/admin/core/types";
import type { FrameSlot } from "@/lib/db/schema";
import { isCommunityFrame } from "@/lib/frame-publication";

export function useSlotEditorController(frameId: number) {
  const router = useRouter();
  const [frame, setFrame] = useState<AdminFrameItem | null>(null);
  const [slots, setSlots] = useState<FrameSlot[]>([]);
  const [savedSnapshot, setSavedSnapshot] = useState("[]");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [previewSample, setPreviewSample] = useState(true);
  const [corsWarning, setCorsWarning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingMode, setSavingMode] = useState<"draft" | "verify" | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(slots) !== savedSnapshot,
    [slots, savedSnapshot],
  );

  const loadFrame = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetchJson<{ data: AdminFrameItem }>(
        `/api/v1/admin/frames/${frameId}`,
      );
      const initialSlots = reindexSlots(res.data.slots);
      setFrame(res.data);
      setSlots(initialSlots);
      setSavedSnapshot(JSON.stringify(initialSlots));
      setSelectedIndex(initialSlots.length > 0 ? 0 : null);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : "Không thể tải thông tin khung ảnh.",
      );
    } finally {
      setLoading(false);
    }
  }, [frameId]);

  useEffect(() => {
    void loadFrame();
  }, [loadFrame]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleSave = useCallback(
    async (verify: boolean) => {
      if (!frame || savingMode) return;
      setSavingMode(verify ? "verify" : "draft");

      try {
        const cleanSlots = reindexSlots(slots);
        const res = await adminFetchJson<{ data: AdminFrameItem }>(
          `/api/v1/admin/frames/${frame.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              slots: cleanSlots,
              isVerified: verify ? true : frame.isVerified,
            }),
          },
        );
        const updatedSlots = reindexSlots(res.data.slots);
        setFrame(res.data);
        setSlots(updatedSlots);
        setSavedSnapshot(JSON.stringify(updatedSlots));
        kittyToast.success({
          id: `frame-slot-saved-${frame.id}`,
          title: verify
            ? isCommunityFrame(frame.sourceFilename)
              ? "Đã xuất bản khung!"
              : "Đã lưu & đánh dấu đã duyệt!"
            : "Đã lưu nháp toạ độ Slot",
          description: `${res.data.name} (${updatedSlots.length} ô ảnh)`,
        });
      } catch (err) {
        const isAuth = err instanceof AdminApiError && err.status === 401;
        kittyToast.error({
          id: "slot-save-err",
          title: isAuth ? "Phiên đăng nhập đã hết hạn" : "Lưu Slot thất bại",
          description:
            err instanceof AdminApiError
              ? err.message
              : "Vui lòng kiểm tra kết nối và thử lại.",
          persistent: isAuth,
          action: isAuth
            ? {
                label: "Đăng nhập lại",
                onClick: () =>
                  router.push(
                    `/admin/login?returnUrl=${encodeURIComponent(`/admin/frames/${frame.id}`)}`,
                  ),
              }
            : undefined,
        });
      } finally {
        setSavingMode(null);
      }
    },
    [frame, router, savingMode, slots],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void handleSave(false);
        return;
      }

      if (inInput) return;
      if (event.key === "Escape") {
        setSelectedIndex(null);
        return;
      }

      if (selectedIndex === null) return;
      const step = event.shiftKey ? 0.01 : 0.002;
      if (
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown"
      ) {
        event.preventDefault();
        setSlots((prev) => {
          const current = prev[selectedIndex];
          if (!current) return prev;
          const next =
            event.key === "ArrowLeft"
              ? updateSlotField(current, "x", current.x - step)
              : event.key === "ArrowRight"
                ? updateSlotField(current, "x", current.x + step)
                : event.key === "ArrowUp"
                  ? updateSlotField(current, "y", current.y - step)
                  : updateSlotField(current, "y", current.y + step);
          return prev.map((s, idx) => (idx === selectedIndex ? next : s));
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, selectedIndex]);

  const addSlot = useCallback(() => {
    if (slots.length >= 16) return;
    const nextIndex = slots.length;
    setSlots((prev) =>
      prev.length >= 16 ? prev : [...prev, createDefaultSlot(prev.length)],
    );
    setSelectedIndex(nextIndex);
  }, [slots.length]);

  const removeSlot = useCallback(
    (idx: number) => {
      const nextLen = Math.max(0, slots.length - 1);
      setSlots((prev) => reindexSlots(prev.filter((_, i) => i !== idx)));
      setSelectedIndex((cur) => {
        if (nextLen === 0 || cur === null) return null;
        return cur >= nextLen ? nextLen - 1 : cur;
      });
    },
    [slots.length],
  );

  const moveSlot = useCallback((from: number, to: number) => {
    setSlots((prev) => reorderSlots(prev, from, to));
    setSelectedIndex(to);
  }, []);

  const updateSlot = useCallback((idx: number, next: FrameSlot) => {
    setSlots((prev) => prev.map((s, i) => (i === idx ? next : s)));
  }, []);

  return {
    frame,
    slots,
    selectedIndex,
    setSelectedIndex,
    previewSample,
    setPreviewSample,
    corsWarning,
    setCorsWarning,
    loading,
    error,
    isDirty,
    savingMode,
    loadFrame,
    handleSave,
    addSlot,
    removeSlot,
    moveSlot,
    updateSlot,
  };
}
