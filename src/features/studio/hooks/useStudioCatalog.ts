"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchStudioCategories,
  fetchStudioFrameById,
  fetchStudioFrames,
} from "../core/catalog-client";
import type { StudioCategory, StudioFrame } from "../core/studio-types";
import { useStudioStore } from "./useStudioStore";

export interface UseStudioCatalogResult {
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  selectedCategory: string;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  setSelectedCategory: (slug: string) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
  retry: () => void;
}

export function useStudioCatalog(initialFrameId?: number | null): UseStudioCatalogResult {
  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [frames, setFrames] = useState<readonly StudioFrame[]>([]);
  const [totalFrames, setTotalFrames] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const setActiveFrame = useStudioStore((s) => s.setActiveFrame);

  // Debounce search input (~280ms)
  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(searchQuery.trim()), 280);
    return () => window.clearTimeout(id);
  }, [searchQuery]);

  // Load categories once
  useEffect(() => {
    const controller = new AbortController();
    fetchStudioCategories(controller.signal)
      .then((cats) => setCategories(cats))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Không thể tải danh mục.");
      });
    return () => controller.abort();
  }, [reloadNonce]);

  // Bootstrap frame from ?frameId=<id> if supplied
  useEffect(() => {
    if (!initialFrameId || !Number.isInteger(initialFrameId)) return;
    const controller = new AbortController();
    fetchStudioFrameById(initialFrameId, controller.signal)
      .then((frame) => {
        if (frame) {
          setActiveFrame(frame, true);
        }
      })
      .catch(() => {
        // Non-blocking: user can still pick frames manually from catalog
      });
    return () => controller.abort();
  }, [initialFrameId, setActiveFrame]);

  // Load frames matching active category & debounced search
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchStudioFrames({
      category: selectedCategory,
      q: debouncedQuery,
      page: 1,
      limit: 36,
      signal: controller.signal,
    })
      .then((page) => {
        setFrames(page.items);
        setTotalFrames(page.total);
        // Set default fallback frame silently if none selected yet (without forcing Flow B)
        if (!useStudioStore.getState().activeFrame && page.items[0] && !initialFrameId) {
          setActiveFrame(page.items[0], false);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Không thể tải kho khung ảnh.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, initialFrameId, reloadNonce, selectedCategory, setActiveFrame]);

  const resetFilters = useCallback(() => {
    setSelectedCategory("all");
    setSearchQuery("");
    setDebouncedQuery("");
  }, []);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    categories,
    frames,
    totalFrames,
    selectedCategory,
    searchQuery,
    loading,
    error,
    setSelectedCategory,
    setSearchQuery,
    resetFilters,
    retry,
  };
}
