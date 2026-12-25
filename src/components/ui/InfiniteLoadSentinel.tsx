"use client";

import { useEffect, useRef } from "react";

interface InfiniteLoadSentinelProps {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  loadedCount?: number;
  totalCount?: number;
}

function findScrollParent(node: HTMLElement | null): HTMLElement | null {
  const sheet = node?.closest<HTMLElement>("[data-kb-sheet-scroll]");
  if (sheet) return sheet;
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

const PRELOAD_DISTANCE_PX = 100;

/** Measure the actual visible scroll viewport, including a translated bottom sheet. */
function remainingDistance(el: HTMLElement) {
  const viewport = window.visualViewport;
  let visibleTop = viewport?.offsetTop ?? 0;
  let visibleBottom = visibleTop + (viewport?.height ?? window.innerHeight);
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    if (!/(auto|scroll|overlay|hidden|clip)/.test(window.getComputedStyle(parent).overflowY)) continue;
    const rect = parent.getBoundingClientRect();
    const top = rect.top + parent.clientTop;
    visibleTop = Math.max(visibleTop, top);
    visibleBottom = Math.min(visibleBottom, top + parent.clientHeight);
  }
  if (visibleBottom <= visibleTop || !el.getClientRects().length) return Infinity;
  // The user reaches the last card before reaching the loading row and safe-area padding.
  // Measure against the grid itself, not the blank space beneath it.
  const gridBottom = el.previousElementSibling?.getBoundingClientRect().bottom ?? el.getBoundingClientRect().top;
  return Math.round(Math.max(0, gridBottom - visibleBottom));
}

export function InfiniteLoadSentinel({
  hasMore,
  loading,
  onLoadMore,
  loadedCount,
  totalCount,
}: InfiniteLoadSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;
  const requested = useRef<{ count: number | undefined } | null>(null);

  useEffect(() => {
    if (!hasMore) {
      requested.current = null;
      return;
    }
    if (loading) return;
    const el = sentinelRef.current;
    if (!el) return;

    const root = findScrollParent(el);
    let raf = 0;
    const check = () => {
      raf = 0;
      if (remainingDistance(el) > PRELOAD_DISTANCE_PX) {
        requested.current = null;
        return;
      }
      if (requested.current && requested.current.count === loadedCount) return;
      requested.current = { count: loadedCount };
      onLoadMoreRef.current();
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(check);
    };

    // Native scroller events are essential for momentum scrolling inside iOS drawers.
    root?.addEventListener("scroll", schedule, { passive: true });
    root?.addEventListener("touchmove", schedule, { passive: true });
    root?.addEventListener("touchend", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    if (root) observer?.observe(root);
    if (el.parentElement) observer?.observe(el.parentElement);
    // Wake up when the compositor crosses the threshold, even if touch scrolling coalesces events.
    const gridBottom = el.previousElementSibling?.getBoundingClientRect().bottom ?? el.getBoundingClientRect().top;
    const gap = Math.max(0, el.getBoundingClientRect().top - gridBottom);
    const intersection = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(schedule, { root, rootMargin: `0px 0px ${PRELOAD_DISTANCE_PX + gap}px 0px` })
      : null;
    intersection?.observe(el);
    schedule();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      root?.removeEventListener("scroll", schedule);
      root?.removeEventListener("touchmove", schedule);
      root?.removeEventListener("touchend", schedule);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      observer?.disconnect();
      intersection?.disconnect();
    };
  }, [hasMore, loading, loadedCount]);

  if (!hasMore && !loading) return null;

  return (
    <div
      ref={sentinelRef}
      data-infinite-load-sentinel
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
