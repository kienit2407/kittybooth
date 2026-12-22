"use client";

import { useCallback, useEffect, useState } from "react";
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
}

export function useStickerCatalog(): UseStickerCatalogResult {
  const [stickers, setStickers] = useState<readonly StickerCatalogItem[]>([]);
  const [categories, setCategories] = useState<readonly string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchStudioStickers({
      category: selectedCategory,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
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
  }, [reloadNonce, selectedCategory]);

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
  };
}
