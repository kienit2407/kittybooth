"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  clearAllCaptures,
  deleteCapture,
  GalleryStorageError,
  isIndexedDbAvailable,
  listCaptures,
  saveCapture,
  sortCapturesNewestFirst,
  type GalleryCaptureRecord,
} from "../core/gallery-db";
import {
  GALLERY_EXTERNAL_SAVE_EVENT,
  notifyGalleryCountChanged,
  notifyGalleryExternalSave,
} from "./useGalleryCount";

export interface GalleryViewItem {
  readonly record: GalleryCaptureRecord;
  readonly thumbnailUrl: string;
}

export type GalleryLoadStatus = "loading" | "ready" | "error" | "unsupported";

export interface UseLocalGalleryResult {
  readonly items: readonly GalleryViewItem[];
  readonly status: GalleryLoadStatus;
  readonly errorMessage: string | null;
  readonly totalCount: number;
  readonly refresh: () => Promise<void>;
  readonly deleteItemWithUndo: (id: string) => void;
  readonly clearAll: () => Promise<boolean>;
}

interface PendingDelete {
  readonly timerId: number;
  readonly item: GalleryViewItem;
}

function revokeThumbUrls(list: readonly GalleryViewItem[]): void {
  for (const entry of list) {
    try {
      URL.revokeObjectURL(entry.thumbnailUrl);
    } catch {
      // Ignore revoke errors
    }
  }
}

function insertSortedItem(
  current: readonly GalleryViewItem[],
  entry: GalleryViewItem,
): GalleryViewItem[] {
  return sortCapturesNewestFirst(
    [...current, entry].map((item) => ({ createdAt: item.record.createdAt, item })),
  ).map((wrapped) => wrapped.item);
}

export function useLocalGallery(): UseLocalGalleryResult {
  const [items, setItems] = useState<GalleryViewItem[]>([]);
  const [status, setStatus] = useState<GalleryLoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const itemsRef = useRef<GalleryViewItem[]>([]);
  const pendingDeletesRef = useRef<Map<string, PendingDelete>>(new Map());
  const mountedRef = useRef(true);
  const refreshSeqRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!isIndexedDbAvailable()) {
      setStatus("unsupported");
      setErrorMessage("Trình duyệt này không hỗ trợ lưu ảnh cục bộ (IndexedDB).");
      return;
    }

    const seq = ++refreshSeqRef.current;
    if (!hasLoadedRef.current) setStatus("loading");
    setErrorMessage(null);

    try {
      const rows = await listCaptures();
      const pendingIds = new Set(pendingDeletesRef.current.keys());
      const visible = rows
        .filter((r) => !pendingIds.has(r.id))
        .map((record) => ({
          record,
          thumbnailUrl: URL.createObjectURL(record.thumbnailBlob),
        }));

      if (!mountedRef.current || seq !== refreshSeqRef.current) {
        revokeThumbUrls(visible);
        return;
      }

      revokeThumbUrls(itemsRef.current);
      itemsRef.current = visible;
      hasLoadedRef.current = true;
      setItems(visible);
      setStatus("ready");
    } catch (err) {
      if (!mountedRef.current || seq !== refreshSeqRef.current) return;
      const storageErr =
        err instanceof GalleryStorageError
          ? err
          : new GalleryStorageError("unknown", "Không thể tải danh sách ảnh đã chụp.");
      setErrorMessage(storageErr.message);
      setStatus(storageErr.code === "unsupported" ? "unsupported" : "error");
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    const pendingMap = pendingDeletesRef.current;

    const flushPendingDeletes = () => {
      for (const [id, pending] of pendingMap.entries()) {
        window.clearTimeout(pending.timerId);
        kittyToast.dismiss(`gallery-undo-${id}`);
        void deleteCapture(id).catch(() => undefined);
        revokeThumbUrls([pending.item]);
      }
      pendingMap.clear();
    };

    const handleExternalSave = () => void refresh();
    window.addEventListener(GALLERY_EXTERNAL_SAVE_EVENT, handleExternalSave);
    window.addEventListener("pagehide", flushPendingDeletes);

    return () => {
      mountedRef.current = false;
      window.removeEventListener(GALLERY_EXTERNAL_SAVE_EVENT, handleExternalSave);
      window.removeEventListener("pagehide", flushPendingDeletes);
      flushPendingDeletes();
      revokeThumbUrls(itemsRef.current);
      itemsRef.current = [];
    };
  }, [refresh]);

  const deleteItemWithUndo = useCallback((id: string) => {
    const target = itemsRef.current.find((entry) => entry.record.id === id);
    if (!target) return;

    const next = itemsRef.current.filter((entry) => entry.record.id !== id);
    itemsRef.current = next;
    setItems(next);

    const timerId = window.setTimeout(() => {
      pendingDeletesRef.current.delete(id);
      void deleteCapture(id)
        .then(() => {
          revokeThumbUrls([target]);
          notifyGalleryCountChanged();
        })
        .catch(() => {
          if (!mountedRef.current) return;
          const restored = insertSortedItem(itemsRef.current, target);
          itemsRef.current = restored;
          setItems(restored);
          kittyToast.error({
            id: `gallery-delete-fail-${id}`,
            title: "Không thể xóa ảnh khỏi bộ nhớ máy",
            description: "Ảnh đã được khôi phục lại trong thư viện.",
          });
        });
    }, 5200);

    pendingDeletesRef.current.set(id, { timerId, item: target });

    kittyToast.info({
      id: `gallery-undo-${id}`,
      title: "Đã xóa 1 tấm ảnh khỏi máy",
      description: target.record.frameName,
      duration: 5000,
      action: {
        label: "Hoàn tác",
        onClick: () => {
          const pending = pendingDeletesRef.current.get(id);
          if (!pending || !mountedRef.current) return;
          window.clearTimeout(pending.timerId);
          pendingDeletesRef.current.delete(id);
          const restored = insertSortedItem(itemsRef.current, pending.item);
          itemsRef.current = restored;
          setItems(restored);
          kittyToast.success({ id: `gallery-restored-${id}`, title: "Đã khôi phục tấm ảnh" });
        },
      },
    });
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await clearAllCaptures();
      refreshSeqRef.current += 1;
      for (const [id, pending] of pendingDeletesRef.current.entries()) {
        window.clearTimeout(pending.timerId);
        kittyToast.dismiss(`gallery-undo-${id}`);
        revokeThumbUrls([pending.item]);
      }
      pendingDeletesRef.current.clear();

      revokeThumbUrls(itemsRef.current);
      itemsRef.current = [];
      setItems([]);
      notifyGalleryCountChanged();
      kittyToast.success({ id: "gallery-cleared", title: "Đã dọn sạch toàn bộ Ảnh đã chụp" });
      return true;
    } catch (err) {
      kittyToast.error({
        id: "gallery-clear-err",
        title: "Không thể xóa thư viện ảnh",
        description: err instanceof Error ? err.message : undefined,
      });
      return false;
    }
  }, []);

  return {
    items,
    status,
    errorMessage,
    totalCount: items.length,
    refresh,
    deleteItemWithUndo,
    clearAll,
  };
}

export async function saveCaptureAndNotify(record: GalleryCaptureRecord): Promise<void> {
  await saveCapture(record);
  notifyGalleryExternalSave();
}
