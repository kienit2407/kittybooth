"use client";

import { useEffect, useRef } from "react";

interface InfiniteLoadSentinelProps {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  loadedCount?: number;
  totalCount?: number;
  rootMargin?: string;
}

function findScrollParent(node: HTMLElement | null): HTMLElement | null {
  let parent = node?.parentElement ?? null;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (/(auto|scroll|overlay)/.test(style.overflowY)) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

/**
 * Automatic infinite-scroll sentinel using IntersectionObserver.
 * Triggers `onLoadMore` smoothly as the user scrolls near the bottom of the list.
 */
export function InfiniteLoadSentinel({
  hasMore,
  loading,
  onLoadMore,
  loadedCount,
  totalCount,
  rootMargin = "260px 0px",
}: InfiniteLoadSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (!hasMore || loading) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const root = findScrollParent(el);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      { root, rootMargin, threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, rootMargin]);

  if (!hasMore && !loading) return null;

  return (
    <div
      ref={sentinelRef}
      aria-live="polite"
      className="flex min-h-9 items-center justify-center py-2 text-xs font-extrabold text-[var(--kb-ink-soft)]"
    >
      {loading && (
        <span className="kb-tabular inline-flex items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)] px-3 py-1">
          <span
            aria-hidden="true"
            className="size-2 animate-pulse rounded-full bg-[var(--kb-strawberry)]"
          />
          {typeof loadedCount === "number" && typeof totalCount === "number"
            ? `Đang tải thêm khung (${loadedCount}/${totalCount})...`
            : "Đang tải thêm khung..."}
        </span>
      )}
    </div>
  );
}
