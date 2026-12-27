"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchStudioStickers } from "../core/catalog-client";
import type { StickerCatalogItem } from "../core/editor-types";

export interface UseStickerCatalogResult {
  stickers: readonly StickerCatalogItem[];
  categories: readonly string[];
  selectedCategory: string;
  loading: boolean;
  error: string | null;
  setSelectedCategory: (category: string) => void;
  retry: () => void;
  activate: () => void;
}

export function useStickerCatalog(): UseStickerCatalogResult {
  const [stickers, setStickers] = useState<readonly StickerCatalogItem[]>([]);
  const [categories, setCategories] = useState<readonly string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [activated, setActivated] = useState(false);
  const lastLoadedAt = useRef(0);
  const activate = useCallback(() => {
    setActivated(true);
    if (lastLoadedAt.current && Date.now() - lastLoadedAt.current >= 60_000) {
      lastLoadedAt.current = 0;
      setReloadNonce((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    if (!activated) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchStudioStickers({
      category: selectedCategory,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        lastLoadedAt.current = Date.now();
        setStickers(res.items);
        setCategories(res.categories);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Không thể tải kho sticker.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [activated, reloadNonce, selectedCategory]);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    stickers,
    categories,
    selectedCategory,
    loading,
    error,
    setSelectedCategory,
    retry,
    activate,
  };
}
