"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  fetchStudioCategories,
  fetchStudioFrameById,
  fetchStudioFrames,
} from "../core/catalog-client";
import type { StudioCategory, StudioFrame } from "../core/studio-types";
import { useStudioStore } from "./useStudioStore";

const PAGE_SIZE = 36;

export interface UseStudioCatalogResult {
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  selectedCategory: string;
  searchQuery: string;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  setSelectedCategory: (slug: string) => void;
  setSearchQuery: (query: string) => void;
  loadMore: () => void;
  resetFilters: () => void;
  retry: () => void;
}

export function useStudioCatalog(
  initialFrameId?: number | null,
): UseStudioCatalogResult {
  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [frames, setFrames] = useState<readonly StudioFrame[]>([]);
  const [totalFrames, setTotalFrames] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const framesRef = useRef<readonly StudioFrame[]>([]);
  const loadMoreControllerRef = useRef<AbortController | null>(null);
  const setActiveFrame = useStudioStore((s) => s.setActiveFrame);
  const hasValidInitialFrameId = Boolean(
    initialFrameId && Number.isInteger(initialFrameId),
  );

  useEffect(() => {
    return () => {
      loadMoreControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(searchQuery.trim()), 280);
    return () => window.clearTimeout(id);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudioCategories(controller.signal)
      .then((cats) => {
        if (controller.signal.aborted) return;
        setCategories(cats);
      })
      .catch(() => {
        // Non-blocking: frame grid still works with "Tất cả"
      });
    return () => controller.abort();
  }, [reloadNonce]);

  // Bootstrap ?frameId=<id> strictly once per session so Capture <-> Editor never resets user's choice
  useEffect(() => {
    if (!hasValidInitialFrameId || !initialFrameId) return;
    if (useStudioStore.getState().bootstrappedFrameId === initialFrameId) return;

    const controller = new AbortController();
    fetchStudioFrameById(initialFrameId, controller.signal)
      .then((frame) => {
        if (controller.signal.aborted) return;
        const state = useStudioStore.getState();
        state.markFrameBootstrapped(initialFrameId);
        if (frame) {
          setActiveFrame(frame, true);
        } else if (!state.activeFrame && framesRef.current[0]) {
          setActiveFrame(framesRef.current[0], false);
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        const state = useStudioStore.getState();
        state.markFrameBootstrapped(initialFrameId);
        if (!state.activeFrame && framesRef.current[0]) {
          setActiveFrame(framesRef.current[0], false);
        }
      });
    return () => controller.abort();
  }, [hasValidInitialFrameId, initialFrameId, setActiveFrame]);

  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    const controller = new AbortController();
    setLoading(true);
    setLoadingMore(false);
    setError(null);
    setPage(1);

    fetchStudioFrames({
      category: selectedCategory,
      q: debouncedQuery,
      page: 1,
      limit: PAGE_SIZE,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        framesRef.current = result.items;
        setFrames(result.items);
        setTotalFrames(result.total);
        setPage(result.page);
        setHasMore(result.hasMore);

        const state = useStudioStore.getState();
        const waitingForBootstrap =
          hasValidInitialFrameId && state.bootstrappedFrameId !== initialFrameId;
        if (!state.activeFrame && result.items[0] && !waitingForBootstrap) {
          setActiveFrame(result.items[0], false);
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
  }, [
    debouncedQuery,
    hasValidInitialFrameId,
    initialFrameId,
    reloadNonce,
    selectedCategory,
    setActiveFrame,
  ]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    loadMoreControllerRef.current?.abort();
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setLoadingMore(true);

    fetchStudioFrames({
      category: selectedCategory,
      q: debouncedQuery,
      page: page + 1,
      limit: PAGE_SIZE,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setFrames((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const uniqueNext = result.items.filter((item) => !seen.has(item.id));
          return [...prev, ...uniqueNext];
        });
        setTotalFrames(result.total);
        setPage(result.page);
        setHasMore(result.hasMore);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        kittyToast.error({
          id: "frames-load-more-error",
          title:
            err instanceof Error
              ? err.message
              : "Không thể tải thêm khung ảnh.",
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingMore(false);
      });
  }, [debouncedQuery, hasMore, loading, loadingMore, page, selectedCategory]);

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
    loadingMore,
    hasMore,
    error,
    setSelectedCategory,
    setSearchQuery,
    loadMore,
    resetFilters,
    retry,
  };
}
