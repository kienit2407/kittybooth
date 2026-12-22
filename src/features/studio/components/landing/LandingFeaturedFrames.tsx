"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FrameCatalogNavIcon } from "@/components/icons/FrameCatalogNavIcon";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import {
  fetchStudioCategories,
  fetchStudioFrames,
} from "../../core/catalog-client";
import type { StudioCategory, StudioFrame } from "../../core/studio-types";
import { LandingFrameCardGrid } from "./LandingFrameCardGrid";

interface LandingFeaturedFramesProps {
  onTotalFramesResolved?: (total: number) => void;
}

const INITIAL_LIMIT = 12;

export function LandingFeaturedFrames({
  onTotalFramesResolved,
}: LandingFeaturedFramesProps) {
  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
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

  const loadCategories = useCallback(
    async () => {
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
    },
    [onTotalFramesResolved],
  );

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
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-strawberry-soft)]">
            <FrameCatalogNavIcon
              className="h-5 w-5"
              style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
            />
          </div>
          <div>
            <h2 className="text-xl font-black text-[var(--kb-ink-deep)] sm:text-2xl">
              Khung nổi bật — Chọn là chụp ngay
            </h2>
            <p className="text-xs font-bold text-[var(--kb-ink-soft)] sm:text-sm">
              Chạm vào bất kỳ khung nào để vào buồng chụp kèm khung mờ tạo dáng (Flow B)
            </p>
          </div>
        </div>

        <Link
          href="/studio"
          className="text-xs font-extrabold text-[var(--kb-strawberry-deep)] underline-offset-4 hover:underline sm:text-sm"
        >
          Mở buồng chụp tự do →
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Lọc khung theo danh mục"
        className="mt-4 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:pb-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedSlug === "all"}
          onClick={() => setSelectedSlug("all")}
          className={cn(
            "min-h-10 shrink-0 snap-start cursor-pointer rounded-[var(--kb-radius-pill)] border px-3.5 text-xs font-extrabold transition-all",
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
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedSlug(cat.slug)}
              className={cn(
                "flex min-h-10 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border px-3.5 text-xs font-extrabold transition-all",
                active
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              <span>{cat.name}</span>
              <span
                className={cn(
                  "kb-tabular rounded-[var(--kb-radius-pill)] px-1.5 py-0.5 text-[10px] font-black",
                  active
                    ? "bg-[var(--kb-surface-card)]/25 text-[var(--kb-strawberry-fg)]"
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
        onResetCategory={() => setSelectedSlug("all")}
        onLoadMore={() => void loadFrames(selectedSlug, page + 1, true)}
      />
    </section>
  );
}
