"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import { labelForStickerCategory } from "../../core/editor-ink";
import type { StickerCatalogItem, StickerLayer } from "../../core/editor-types";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";

interface EditorStickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stickerCatalog: UseStickerCatalogResult;
  activeStickers: readonly StickerLayer[];
  onAddSticker: (item: StickerCatalogItem) => void;
  onDeleteSticker: (id: string) => void;
}

export function EditorStickerSheet({
  open,
  onOpenChange,
  stickerCatalog,
  activeStickers,
  onAddSticker,
  onDeleteSticker,
}: EditorStickerSheetProps) {
  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      allowPreviewInteraction
      open={open}
      onOpenChange={onOpenChange}
      title="Nhãn dán"
      description="Chọn nhãn rồi kéo đến vị trí bạn muốn."
    >
      <div className="space-y-3.5">
        {/* Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => stickerCatalog.setSelectedCategory("all")}
            className={cn(
              "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              stickerCatalog.selectedCategory === "all"
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
            )}
          >
            Tất cả
          </button>
          {stickerCatalog.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => stickerCatalog.setSelectedCategory(cat)}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold capitalize",
                stickerCatalog.selectedCategory === cat
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
              )}
            >
              {labelForStickerCategory(cat)}
            </button>
          ))}
        </div>

        {/* Sticker Catalog Grid with Error / Loading / Empty / Complete */}
        {stickerCatalog.error ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)]/50 p-5 text-center">
            <KittyMascot expression="oops" size={64} />
            <p className="mt-2 text-sm font-black text-[var(--kb-ink-deep)]">
              Chưa tải được kho nhãn dán
            </p>
            <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
              {stickerCatalog.error}
            </p>
            <KittyButton
              variant="primary"
              size="sm"
              className="mt-3"
              leftIcon={<RetryActionIcon className="h-4 w-4" />}
              onClick={stickerCatalog.retry}
            >
              Thử tải lại
            </KittyButton>
          </div>
        ) : stickerCatalog.loading ? (
          <div className="grid grid-cols-4 gap-2.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="kb-skeleton aspect-square rounded-[var(--kb-radius-tile)]"
              />
            ))}
          </div>
        ) : stickerCatalog.stickers.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center">
            <KittyMascot expression="peek" size={60} />
            <p className="mt-2 text-xs font-bold text-[var(--kb-ink-soft)]">
              Nhóm này chưa có nhãn dán.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2.5">
            {stickerCatalog.stickers.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onAddSticker(item)}
                className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2 transition-transform hover:border-[var(--kb-strawberry)] active:scale-95"
              >
                <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[var(--kb-radius-sm)]">
                  <SkeletonImage
                    src={item.imageUrl}
                    alt={item.name}
                    width={44}
                    height={44}
                    loading="lazy"
                    className="h-11 w-11 object-contain"
                  />
                </span>
                <span className="w-full truncate text-center text-[10px] font-bold text-[var(--kb-ink-soft)]">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Active Stickers on Canvas */}
        {activeStickers.length > 0 && (
          <div className="space-y-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Nhãn trên ảnh ({activeStickers.length})
            </p>
            <div className="flex flex-wrap gap-3 pt-1 pr-1">
              {activeStickers.map((layer) => (
                <span
                  key={layer.id}
                  className="relative inline-flex items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] py-2 pr-7 pl-2.5 text-xs font-bold text-[var(--kb-ink-deep)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={layer.imageUrl}
                    alt={layer.name}
                    className="h-4 w-4 object-contain"
                  />
                  <span className="max-w-[90px] truncate">{layer.name}</span>
                  <button
                    type="button"
                    aria-label={`Xóa nhãn ${layer.name}`}
                    onClick={() => onDeleteSticker(layer.id)}
                    data-kb-compact-button
                    className="absolute -top-[3px] -right-[3px] flex size-6 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] text-[var(--kb-danger)] shadow-[0_2px_0_var(--kb-ink-line-strong)] after:absolute after:-inset-1.5"
                  >
                    <DeleteLayerIcon className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </KittySheet>
  );
}
