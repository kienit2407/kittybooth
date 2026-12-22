"use client";


import { useCallback, useEffect, useRef, useState } from "react";

import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import {
  fetchStudioCategories,
  fetchStudioFrames,
} from "../../core/catalog-client";
import type { StudioCategory, StudioFrame } from "../../core/studio-types";
import { LandingFrameCardGrid } from "./LandingFrameCardGrid";

interface LandingFeaturedFramesProps {
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  onTotalFramesResolved?: (total: number) => void;
}

const INITIAL_LIMIT = 12;

export function LandingFeaturedFrames({
  selectedSlug,
  onSelectSlug,
  onTotalFramesResolved,
}: LandingFeaturedFramesProps) {
  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [frames, setFrames] = useState<readonly StudioFrame[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const catAbortRef = useRef<AbortController | null>(null);
  const reportedTotalRef = useRef(false);

  const loadCategories = useCallback(async () => {
    catAbortRef.current?.abort();
    const controller = new AbortController();
    catAbortRef.current = controller;
    try {
      const list = await fetchStudioCategories(controller.signal);
      if (controller.signal.aborted) return;
      setCategories(list);
      if (!reportedTotalRef.current) {
        const sum = list.reduce((acc, item) => acc + item.frameCount, 0);
        if (sum > 0) {
          reportedTotalRef.current = true;
          onTotalFramesResolved?.(sum);
        }
      }
    } catch {
      // Categories chips recover cleanly when frames retry
    }
  }, [onTotalFramesResolved]);

  const loadFrames = useCallback(
    async (slug: string, nextPage: number, append: boolean) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await fetchStudioFrames({
          category: slug === "all" ? undefined : slug,
          page: nextPage,
          limit: INITIAL_LIMIT,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setFrames((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setPage(res.page);
        setHasMore(res.hasMore);

        if (slug === "all" && !reportedTotalRef.current) {
          reportedTotalRef.current = true;
          onTotalFramesResolved?.(res.total);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách khung nổi bật.";
        if (append) {
          kittyToast.error({
            id: "landing-load-more-err",
            title: "Không tải thêm được khung ảnh",
            description: msg,
          });
        } else {
          setError(msg);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [onTotalFramesResolved],
  );

  useEffect(() => {
    void loadCategories();
    return () => {
      catAbortRef.current?.abort();
    };
  }, [loadCategories]);

  useEffect(() => {
    void loadFrames(selectedSlug, 1, false);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadFrames, selectedSlug]);

  const handleRetry = () => {
    void loadCategories();
    void loadFrames(selectedSlug, 1, false);
  };

  return (
    <section
      id="kho-khung"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pt-10 pb-8 sm:px-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--kb-ink-deep)] sm:text-4xl">
            Kho khung ảnh thật.
          </h2>
          <p className="mt-1 text-sm font-semibold text-[var(--kb-ink-soft)]">
            Bấm vào bất kỳ khung nào để mở thẳng buồng chụp với khung đó.
          </p>
        </div>
        {total > 0 && (
          <span className="kb-tabular rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--kb-ink-soft)]">
            {total} khung đang sẵn sàng
          </span>
        )}
      </div>

      <div
        role="group"
        aria-label="Lọc khung theo danh mục"
        className="mt-5 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:pb-0"
      >
        <button
          type="button"
          aria-pressed={selectedSlug === "all"}
          onClick={() => onSelectSlug("all")}
          className={cn(
            "min-h-11 shrink-0 snap-start cursor-pointer rounded-[var(--kb-radius-pill)] border px-4 text-xs font-extrabold transition-all sm:text-sm",
            selectedSlug === "all"
              ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
          )}
        >
          Tất cả
        </button>

        {categories.map((cat) => {
          const active = selectedSlug === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectSlug(cat.slug)}
              className={cn(
                "flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border px-4 text-xs font-extrabold transition-all sm:text-sm",
                active
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              <span>{cat.name.replace(/^Frame /, "")}</span>
              <span
                className={cn(
                  "kb-tabular rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                  active
                    ? "bg-[var(--kb-surface-card)]/20 text-[var(--kb-strawberry-fg)]"
                    : "bg-[var(--kb-paper-grid)] text-[var(--kb-ink-soft)]",
                )}
              >
                {cat.frameCount}
              </span>
            </button>
          );
        })}
      </div>

      <LandingFrameCardGrid
        frames={frames}
        total={total}
        hasMore={hasMore}
        loading={loading}
        loadingMore={loadingMore}
        error={error}
        onRetry={handleRetry}
        onResetCategory={() => onSelectSlug("all")}
        onLoadMore={() => void loadFrames(selectedSlug, page + 1, true)}
      />
    </section>
  );
}
