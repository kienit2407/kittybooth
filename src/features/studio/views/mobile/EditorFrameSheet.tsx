"use client";

import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import { FRAME_LAYOUT_CHIPS } from "../../core/editor-ink";
import {
  isBasicFrameCategory,
  type BasicFrameBackground,
} from "../../core/editor-types";
import {
  stripFrameCategoryPrefix,
  type StudioFrame,
} from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { BasicColorPickerSection } from "./BasicColorPickerSection";
import { EditorFrameSheetGrid } from "./EditorFrameSheetGrid";

interface EditorFrameSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: UseStudioCatalogResult;
  activeFrame: StudioFrame | null;
  basicBg: BasicFrameBackground;
  onSelectFrame: (frame: StudioFrame) => void;
  onChangeBasicBg: (patch: Partial<BasicFrameBackground>) => void;
}

export function EditorFrameSheet({
  open,
  onOpenChange,
  catalog,
  activeFrame,
  basicBg,
  onSelectFrame,
  onChangeBasicBg,
}: EditorFrameSheetProps) {
  const showBasicPicker = isBasicFrameCategory(activeFrame);

  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      allowPreviewInteraction
      open={open}
      onOpenChange={onOpenChange}
      title="Khung ảnh"
      description="Chọn khổ ảnh và khung để xem trực tiếp."
    >
      <div className="space-y-3">
        {showBasicPicker && (
          <BasicColorPickerSection
            basicBg={basicBg}
            onChangeBasicBg={onChangeBasicBg}
          />
        )}

        <div className="relative">
          <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
          <input
            id="kb-editor-frame-search"
            name="editorFrameSearch"
            type="search"
            value={catalog.searchQuery}
            onChange={(e) => catalog.setSearchQuery(e.target.value)}
            placeholder="Tìm khung ảnh"
            aria-label="Tìm khung ảnh"
            className="h-11 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-sm font-bold text-[var(--kb-ink-deep)] placeholder:text-[var(--kb-ink-muted)]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="Lọc theo khổ ảnh">
          <span className="shrink-0 pr-0.5 text-[11px] font-black text-[var(--kb-ink-soft)]">
            Khổ ảnh:
          </span>
          {FRAME_LAYOUT_CHIPS.map((chip) => {
            const active = catalog.selectedLayoutPreset === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => catalog.setSelectedLayoutPreset(chip.id)}
                className={cn(
                  "min-h-10 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
                  active
                    ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)]",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Lọc theo danh mục">
          <button
            type="button"
            aria-pressed={catalog.selectedCategory === "all"}
            onClick={() => catalog.setSelectedCategory("all")}
            className={cn(
              "min-h-10 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              catalog.selectedCategory === "all"
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
            )}
          >
            Tất cả
          </button>
          {catalog.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={catalog.selectedCategory === cat.slug}
              onClick={() => catalog.setSelectedCategory(cat.slug)}
              className={cn(
                "min-h-10 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
                catalog.selectedCategory === cat.slug
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
              )}
            >
              {stripFrameCategoryPrefix(cat.name)} ({cat.frameCount})
            </button>
          ))}
        </div>

        <EditorFrameSheetGrid
          catalog={catalog}
          activeFrame={activeFrame}
          onSelectFrame={onSelectFrame}
        />
      </div>
    </KittySheet>
  );
}
