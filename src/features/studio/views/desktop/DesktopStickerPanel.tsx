"use client";

import { SkeletonImage } from "@/components/ui/SkeletonImage";

import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import { labelForStickerCategory } from "../../core/editor-ink";
import type { StickerCatalogItem, StickerLayer } from "../../core/editor-types";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";

export function DesktopStickerPanel({
  stickerCatalog,
  activeStickers,
  onAddSticker,
  onDeleteSticker,
}: {
  stickerCatalog: UseStickerCatalogResult;
  activeStickers: readonly StickerLayer[];
  onAddSticker: (item: StickerCatalogItem) => void;
  onDeleteSticker: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc nhóm nhãn dán">
        <button
          type="button"
          aria-pressed={stickerCatalog.selectedCategory === "all"}
          onClick={() => stickerCatalog.setSelectedCategory("all")}
          className={cn(
            "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
            stickerCatalog.selectedCategory === "all"
              ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
          )}
        >
          Tất cả
        </button>
        {stickerCatalog.categories.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={stickerCatalog.selectedCategory === cat}
            onClick={() => stickerCatalog.setSelectedCategory(cat)}
            className={cn(
              "min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
              stickerCatalog.selectedCategory === cat
                ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
            )}
          >
            {labelForStickerCategory(cat)}
          </button>
        ))}
      </div>

      {stickerCatalog.error ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)]/50 p-4 text-center">
          <KittyMascot expression="oops" size={60} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            {stickerCatalog.error}
          </p>
          <KittyButton
            variant="primary"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="h-3.5 w-3.5" />}
            onClick={stickerCatalog.retry}
          >
            Thử tải lại
          </KittyButton>
        </div>
      ) : !stickerCatalog.loading && stickerCatalog.stickers.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center">
          <KittyMascot expression="peek" size={60} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Chưa có nhãn dán
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {stickerCatalog.loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="kb-skeleton aspect-square rounded-[var(--kb-radius-control)]"
                />
              ))
            : stickerCatalog.stickers.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onAddSticker(item)}
                  className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2 transition-transform hover:scale-105 hover:border-[var(--kb-strawberry)] active:scale-95"
                >
                  <SkeletonImage
                    src={item.imageUrl}
                    alt={item.name}
                    width={52}
                    height={52}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
        </div>
      )}

      {activeStickers.length > 0 && (
        <div className="space-y-1.5 border-t border-[var(--kb-ink-line)] pt-3">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Nhãn trên ảnh ({activeStickers.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {activeStickers.map((stk) => (
              <button
                key={stk.id}
                type="button"
                aria-label={`Xóa nhãn ${stk.name}`}
                onClick={() => onDeleteSticker(stk.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--kb-ink-deep)] hover:border-[var(--kb-danger)] hover:text-[var(--kb-danger)]"
              >
                <span>{stk.name}</span>
                <DeleteLayerIcon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
