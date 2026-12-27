"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  fetchStudioCategories,
  fetchStudioFrameById,
  fetchStudioFrames,
} from "../core/catalog-client";
import {
  buildStudioDeepLinkKey,
  EMPTY_STUDIO_DEEP_LINK,
  hasStudioDeepLink,
  resolveStudioDeepLink,
  type StudioDeepLinkParams,
} from "../core/studio-deeplink";
import type {
  FrameLayoutFilterPreset,
  StudioCategory,
  StudioFrame,
} from "../core/studio-types";
import { useCatalogRefreshOnReturn } from "./useCatalogRefreshOnReturn";
import { useStudioStore } from "./useStudioStore";

// Page 1 fetches 23 frames so `+1 CustomFrameTileButton = 24` (full rows on 2, 3, and 4-col grids).
// Subsequent pages fetch 24 frames (divisible by 2, 3, and 4) using exact offset so no rows are ever orphaned or skipped.
const FIRST_PAGE_SIZE = 23;
const NEXT_PAGE_SIZE = 24;
// Reuse recent data for step changes, but always refresh on tab return.
const STEP_FRESHNESS_MS = 60_000;

export interface UseStudioCatalogResult {
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  selectedCategory: string;
  selectedLayoutPreset: FrameLayoutFilterPreset;
  searchQuery: string;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  setSelectedCategory: (slug: string) => void;
  setSelectedLayoutPreset: (preset: FrameLayoutFilterPreset) => void;
  setSearchQuery: (query: string) => void;
  loadMore: () => void;
  resetFilters: () => void;
  retry: () => void;
}

export function useStudioCatalog(
  initialDeepLink?: StudioDeepLinkParams | null,
): UseStudioCatalogResult {
  const deepLink = initialDeepLink ?? EMPTY_STUDIO_DEEP_LINK;
  const deepLinkKey = buildStudioDeepLinkKey(deepLink);
  const resolvedDeepLink = resolveStudioDeepLink(deepLink);
  const initialFrameId = deepLink.frameId;

  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [frames, setFrames] = useState<readonly StudioFrame[]>([]);
  const [totalFrames, setTotalFrames] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    resolvedDeepLink.catalogCategory,
  );
  const [selectedLayoutPreset, setSelectedLayoutPreset] =
    useState<FrameLayoutFilterPreset>(resolvedDeepLink.catalogLayoutPreset);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  useCatalogRefreshOnReturn(() => setReloadNonce((n) => n + 1));
  const studioStep = useStudioStore((s) => s.studioStep);
  const previousStep = useRef(studioStep);
  const lastCategoriesAt = useRef(0);
  const lastFramesAt = useRef(0);
  useEffect(() => {
    if (previousStep.current === studioStep) return;
    previousStep.current = studioStep;
    const oldest = Math.min(lastCategoriesAt.current, lastFramesAt.current);
    if (oldest > 0 && Date.now() - oldest >= STEP_FRESHNESS_MS) {
      setReloadNonce((n) => n + 1);
    }
  }, [studioStep]);

  const loadMoreControllerRef = useRef<AbortController | null>(null);
  const autoSelectedKeyRef = useRef<string | null>(null);
  const setActiveFrame = useStudioStore((s) => s.setActiveFrame);
  const hasValidInitialFrameId = Boolean(
    initialFrameId && Number.isInteger(initialFrameId),
  );

  useEffect(() => {
    return () => {
      loadMoreControllerRef.current?.abort();
    };
  }, []);

  // Apply `/studio?layout=...&mode=...` deep-link strictly once per unique URL key
  useEffect(() => {
    if (!hasStudioDeepLink(deepLink)) return;
    const state = useStudioStore.getState();
    if (state.bootstrappedDeepLinkKey === deepLinkKey) return;

    state.applyDeepLink(deepLink, deepLinkKey);
    setSelectedCategory(resolvedDeepLink.catalogCategory);
    setSelectedLayoutPreset(resolvedDeepLink.catalogLayoutPreset);
    autoSelectedKeyRef.current = null;

    if (deepLink.mode === "idol") {
      kittyToast.info({
        id: "deeplink-idol",
        title: "Chế độ chụp cùng Idol",
        description: "Đã bật hướng dẫn tạo dáng và chọn sẵn khung Idol.",
      });
    } else if (deepLink.mode === "mix") {
      kittyToast.info({
        id: "deeplink-mix",
        title: "Chế độ Mix Mode sẵn sàng",
        description: "Chụp dư 6 tấm hoặc bấm vào từng ô để tải ảnh có sẵn từ máy.",
      });
    }
  }, [
    deepLink,
    deepLinkKey,
    resolvedDeepLink.catalogCategory,
    resolvedDeepLink.catalogLayoutPreset,
  ]);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(searchQuery.trim()), 280);
    return () => window.clearTimeout(id);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudioCategories(controller.signal)
      .then((cats) => {
        if (controller.signal.aborted) return;
        lastCategoriesAt.current = Date.now();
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
        } else {
          kittyToast.warning({
            id: "frame-missing",
            title: "Khung này không còn trong kho",
            description: "Bạn có thể chọn khung khác hoặc chụp tự do.",
          });
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        useStudioStore.getState().markFrameBootstrapped(initialFrameId);
        kittyToast.error({
          id: "frame-error",
          title: "Chưa tải được khung",
          description: "Kiểm tra kết nối và chọn lại khung.",
        });
      });
    return () => controller.abort();
  }, [hasValidInitialFrameId, initialFrameId, setActiveFrame]);

  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;
    const controller = new AbortController();
    setLoading(true);
    setLoadingMore(false);
    setHasMore(false);
    setError(null);
    setPage(1);

    fetchStudioFrames({
      category: selectedCategory,
      preset: selectedLayoutPreset,
      q: debouncedQuery,
      page: 1,
      limit: FIRST_PAGE_SIZE,
      offset: 0,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;

        lastFramesAt.current = Date.now();
        setFrames(result.items);
        setTotalFrames(result.total);
        setPage(result.page);
        setHasMore(result.hasMore);

        // For `?mode=idol`, auto-activate the first Idol frame once so Ghost Overlay is immediately ready
        if (
          resolvedDeepLink.autoSelectFirstCategoryFrame &&
          selectedCategory === resolvedDeepLink.catalogCategory &&
          autoSelectedKeyRef.current !== deepLinkKey &&
          result.items.length > 0 &&
          !useStudioStore.getState().activeFrame
        ) {
          autoSelectedKeyRef.current = deepLinkKey;
          setActiveFrame(result.items[0]!, true);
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
    deepLinkKey,
    reloadNonce,
    resolvedDeepLink.autoSelectFirstCategoryFrame,
    resolvedDeepLink.catalogCategory,
    selectedCategory,
    selectedLayoutPreset,
    setActiveFrame,
  ]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || loadMoreControllerRef.current) return;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setLoadingMore(true);

    fetchStudioFrames({
      category: selectedCategory,
      preset: selectedLayoutPreset,
      q: debouncedQuery,
      page: page + 1,
      limit: NEXT_PAGE_SIZE,
      offset: frames.length,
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
        if (loadMoreControllerRef.current === controller) {
          loadMoreControllerRef.current = null;
          setLoadingMore(false);
        }
      });
  }, [
    debouncedQuery,
    frames.length,
    hasMore,
    loading,
    loadingMore,
    page,
    selectedCategory,
    selectedLayoutPreset,
  ]);

  const resetFilters = useCallback(() => {
    setSelectedCategory("all");
    setSelectedLayoutPreset("all");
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
    selectedLayoutPreset,
    searchQuery,
    loading,
    loadingMore,
    hasMore,
    error,
    setSelectedCategory,
    setSelectedLayoutPreset,
    setSearchQuery,
    loadMore,
    resetFilters,
    retry,
  };
}
