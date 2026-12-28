"use client";

import { useState } from "react";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  formatShootExtraSummary,
  stripFrameCategoryPrefix,
  type FrameLayoutFilterPreset,
  type StudioCategory,
  type StudioFrame,
} from "../../core/studio-types";
import { ContributeFrameDialog } from "../community/ContributeFrameDialog";
import { FramePickerGrid } from "./FramePickerGrid";

export interface FramePickerContentProps {
  categories: readonly StudioCategory[];
  frames: readonly StudioFrame[];
  totalFrames: number;
  hasMore: boolean;
  loadingMore: boolean;
  activeFrame: StudioFrame | null;
  selectedCategory: string;
  selectedLayoutPreset: FrameLayoutFilterPreset;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  ghostOverlayEnabled?: boolean;
  ghostOpacity?: number;
  shootExtra: boolean;
  onSelectCategory: (slug: string) => void;
  onSelectLayoutPreset: (preset: FrameLayoutFilterPreset) => void;
  onChangeSearch: (query: string) => void;
  onLoadMore: () => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onSelectFrame: (frame: StudioFrame) => void;
  onToggleGhost?: (enabled: boolean) => void;
  onChangeGhostOpacity?: (opacity: number) => void;
  onToggleShootExtra: (enabled: boolean) => void;
  gridClassName?: string;
  fillAvailableHeight?: boolean;
}

const LAYOUT_FILTER_CHIPS: readonly { id: FrameLayoutFilterPreset; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "1x4", label: "1×4 (4 ô)" },
  { id: "2x2", label: "2×2 (4 ô)" },
  { id: "2x3", label: "2×3 (6 ô)" },
];

export function FramePickerContent({
  categories,
  frames,
  totalFrames,
  hasMore,
  loadingMore,
  activeFrame,
  selectedCategory,
  selectedLayoutPreset,
  searchQuery,
  loading,
  error,
  shootExtra,
  onSelectCategory,
  onSelectLayoutPreset,
  onChangeSearch,
  onLoadMore,
  onResetFilters,
  onRetry,
  onSelectFrame,
  onToggleShootExtra,
  gridClassName = "grid-cols-3 gap-2.5",
  fillAvailableHeight = false,
}: FramePickerContentProps) {
  const [contributeOpen, setContributeOpen] = useState(false);
  const baseSlots = activeFrame?.slots.length || activeFrame?.slotCount || 4;

  return (
    <div className={fillAvailableHeight ? "flex min-h-full flex-col gap-3" : "space-y-3"}>
      {/* Top Quick Bar: Shoot Extra + Contribute Frame */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/65 p-3">
          <div>
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Chụp thêm 2 tấm
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
              {formatShootExtraSummary(baseSlots)}
            </p>
          </div>
          <KittySwitch
            checked={shootExtra}
            onCheckedChange={onToggleShootExtra}
            ariaLabel="Bật hoặc tắt chụp thêm 2 tấm"
          />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-strawberry)]/35 bg-[var(--kb-strawberry-soft)]/40 p-3">
          <div className="min-w-0">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Đóng góp khung mới
            </p>
            <p className="mt-0.5 truncate text-[11px] font-bold text-[var(--kb-ink-soft)]">
              Gửi thiết kế .PNG chờ duyệt
            </p>
          </div>
          <button
            type="button"
            onClick={() => setContributeOpen(true)}
            className="min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-3 text-xs font-extrabold text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)] transition-transform active:translate-y-[1px]"
          >
            Gửi khung
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
        <input
          id="kb-capture-frame-search"
          name="captureFrameSearch"
          type="search"
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="Tìm khung Idol, Hàn Quốc, Basic..."
          aria-label="Tìm kiếm khung ảnh"
          className="h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-sm font-bold text-[var(--kb-ink-deep)] placeholder:text-[var(--kb-ink-muted)]"
        />
      </div>

      {/* Layout Filter Chips (1x4 / 2x2 / 2x3) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="Lọc theo khổ ảnh">
        <span className="shrink-0 pr-1 text-[11px] font-black text-[var(--kb-ink-soft)]">
          Khổ ảnh:
        </span>
        {LAYOUT_FILTER_CHIPS.map((chip) => {
          const active = selectedLayoutPreset === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectLayoutPreset(chip.id)}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold transition-colors",
                active
                  ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Category Filter Chips (without redundant "Frame " prefix) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Lọc theo danh mục">
        <button
          type="button"
          aria-pressed={selectedCategory === "all"}
          onClick={() => onSelectCategory("all")}
          className={cn(
            "min-h-10 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
            selectedCategory === "all"
              ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
          )}
        >
          Tất cả
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategory === cat.slug}
            onClick={() => onSelectCategory(cat.slug)}
            className={cn(
              "min-h-10 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              selectedCategory === cat.slug
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
            )}
          >
            {stripFrameCategoryPrefix(cat.name)} ({cat.frameCount})
          </button>
        ))}
      </div>

      <FramePickerGrid
        frames={frames}
        totalFrames={totalFrames}
        hasMore={hasMore}
        loadingMore={loadingMore}
        activeFrame={activeFrame}
        loading={loading}
        error={error}
        onLoadMore={onLoadMore}
        onResetFilters={onResetFilters}
        onRetry={onRetry}
        onSelectFrame={onSelectFrame}
        gridClassName={gridClassName}
        fillAvailableHeight={fillAvailableHeight}
      />
      <ContributeFrameDialog
        open={contributeOpen}
        onOpenChange={setContributeOpen}
      />
    </div>
  );
}
