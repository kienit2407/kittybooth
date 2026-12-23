"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  fetchStudioCategories,
  fetchStudioFrames,
} from "../../core/catalog-client";
import {
  stripFrameCategoryPrefix,
  type StudioCategory,
  type StudioFrame,
} from "../../core/studio-types";
import { LandingFrameCardGrid } from "./LandingFrameCardGrid";

interface LandingFeaturedFramesProps {
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  onTotalFramesResolved?: (total: number) => void;
}

const FEATURED_COUNT = 6;

/**
 * Picks up to `count` visually diverse frames: prefers distinct categories and
 * unique frame names first, then fills remaining slots without duplicates.
 */
function selectFeaturedFrames(
  items: readonly StudioFrame[],
  count: number,
  diversifyCategories: boolean,
): StudioFrame[] {
  const picked: StudioFrame[] = [];
  const usedIds = new Set<number>();
  const usedNames = new Set<string>();
  const usedCategories = new Set<string>();

  if (diversifyCategories) {
    for (const frame of items) {
      if (picked.length >= count) break;
      const nameKey = frame.name.trim().toLowerCase();
      if (usedCategories.has(frame.category.slug) || usedNames.has(nameKey)) {
        continue;
      }
      picked.push(frame);
      usedIds.add(frame.id);
      usedNames.add(nameKey);
      usedCategories.add(frame.category.slug);
    }
  }

  for (const frame of items) {
    if (picked.length >= count) break;
    const nameKey = frame.name.trim().toLowerCase();
    if (usedIds.has(frame.id) || usedNames.has(nameKey)) continue;
    picked.push(frame);
    usedIds.add(frame.id);
    usedNames.add(nameKey);
  }

  for (const frame of items) {
    if (picked.length >= count) break;
    if (usedIds.has(frame.id)) continue;
    picked.push(frame);
    usedIds.add(frame.id);
  }

  return picked;
}

export function LandingFeaturedFrames({
  selectedSlug,
  onSelectSlug,
  onTotalFramesResolved,
}: LandingFeaturedFramesProps) {
  const [categories, setCategories] = useState<readonly StudioCategory[]>([]);
  const [frames, setFrames] = useState<readonly StudioFrame[]>([]);
  const [total, setTotal] = useState(0);
  const [overallTotal, setOverallTotal] = useState(0);
  const [loading, setLoading] = useState(true);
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
      const sum = list.reduce((acc, item) => acc + item.frameCount, 0);
      if (sum > 0) {
        setOverallTotal(sum);
        if (!reportedTotalRef.current) {
          reportedTotalRef.current = true;
          onTotalFramesResolved?.(sum);
        }
      }
    } catch {
      // Category chips recover cleanly when frames retry
    }
  }, [onTotalFramesResolved]);

  const loadFrames = useCallback(
    async (slug: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const res = await fetchStudioFrames({
          category: slug === "all" ? undefined : slug,
          page: 1,
          limit: slug === "all" ? 36 : 12,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setFrames(selectFeaturedFrames(res.items, FEATURED_COUNT, slug === "all"));
        setTotal(res.total);

        if (slug === "all") {
          setOverallTotal(res.total);
          if (!reportedTotalRef.current) {
            reportedTotalRef.current = true;
            onTotalFramesResolved?.(res.total);
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách khung nổi bật.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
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
    void loadFrames(selectedSlug);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadFrames, selectedSlug]);

  const handleRetry = () => {
    void loadCategories();
    void loadFrames(selectedSlug);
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
              <span>{stripFrameCategoryPrefix(cat.name)}</span>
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
        overallTotal={overallTotal || total}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        onResetCategory={() => onSelectSlug("all")}
      />
    </section>
  );
}
