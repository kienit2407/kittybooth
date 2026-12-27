"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EMPTY_STACK_ALBUM, type StackAlbum } from "../core/stack/stack-album";
import { readStackAlbum, writeStackAlbum } from "../core/stack/stack-state";
import type { GalleryViewItem } from "./useLocalGallery";

export function useStackAlbum() {
  const [album, setAlbum] = useState<StackAlbum>(EMPTY_STACK_ALBUM);
  const [importedItems, setImportedItems] = useState<GalleryViewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const urls = useRef<GalleryViewItem[]>([]);
  const live = useRef(false);
  const writing = useRef(false);

  const replace = useCallback((next: StackAlbum) => {
    const mapped = next.imports.map(record => ({ record, thumbnailUrl: URL.createObjectURL(record.thumbnailBlob) }));
    const old = urls.current;
    urls.current = mapped;
    setAlbum(next); setImportedItems(mapped);
    old.forEach(x => URL.revokeObjectURL(x.thumbnailUrl));
  }, []);

  const reload = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const next = await readStackAlbum();
      if (live.current) replace(next);
    } catch {
      if (live.current) setError("Không mở được ảnh riêng đã lưu. Hãy thử lại.");
    } finally { if (live.current) setLoading(false); }
  }, [replace]);

  useEffect(() => {
    live.current = true;
    void reload();
    return () => { live.current = false; urls.current.forEach(x => URL.revokeObjectURL(x.thumbnailUrl)); urls.current = []; };
  }, [reload]);

  const save = useCallback(async (next: StackAlbum) => {
    if (writing.current) return false;
    writing.current = true; setSaving(true);
    try {
      await writeStackAlbum(next);
      if (live.current) { replace(next); setError(null); }
      return true;
    } catch {
      if (live.current) setError("Không lưu được hộp kỷ niệm. Kiểm tra dung lượng trên trình duyệt và thử lại.");
      return false;
    } finally {
      writing.current = false;
      if (live.current) setSaving(false);
    }
  }, [replace]);

  return { album, importedItems, loading, error, saving, reload, save };
}
