"use client";

import { AddTextLayerIcon } from "@/components/icons/AddTextLayerIcon";
import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { cn } from "@/lib/utils";
import type {
  StickerCatalogItem,
  StickerLayer,
  TextLayer,
} from "../../core/editor-types";
import type { UseStickerCatalogResult } from "../../hooks/useStickerCatalog";
import { EditorTextStyleControls } from "../mobile/EditorTextStyleControls";

export function DesktopTextPanel({
  textLayers,
  selectedTextId,
  onSelectText,
  onAddText,
  onUpdateText,
  onDeleteText,
}: {
  textLayers: readonly TextLayer[];
  selectedTextId: string | null;
  onSelectText: (id: string) => void;
  onAddText: () => void;
  onUpdateText: (id: string, patch: Partial<Omit<TextLayer, "id">>) => void;
  onDeleteText: (id: string) => void;
}) {
  const activeLayer =
    textLayers.find((l) => l.id === selectedTextId) ?? textLayers.at(-1) ?? null;

  return (
    <div className="space-y-3.5">
      <KittyButton
        variant="primary"
        size="sm"
        className="w-full"
        leftIcon={<AddTextLayerIcon className="h-4 w-4" />}
        onClick={onAddText}
      >
        Thêm chữ
      </KittyButton>

      {textLayers.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {textLayers.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => onSelectText(layer.id)}
              className={cn(
                "max-w-[140px] cursor-pointer truncate rounded-[var(--kb-radius-pill)] border px-3 py-1 text-xs font-extrabold",
                activeLayer?.id === layer.id
                  ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)] text-[var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
              )}
            >
              {layer.text}
            </button>
          ))}
        </div>
      )}

      {activeLayer ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              id="kb-desktop-editor-text-input"
              name="editorTextLayer"
              type="text"
              maxLength={60}
              value={activeLayer.text}
              onChange={(e) => onUpdateText(activeLayer.id, { text: e.target.value })}
              aria-label="Lời nhắn"
              placeholder="Viết lời nhắn"
              className="h-10 min-w-0 flex-1 rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-sm font-extrabold text-[var(--kb-ink-deep)]"
            />
            <button
              type="button"
              aria-label="Xóa lớp chữ này"
              onClick={() => onDeleteText(activeLayer.id)}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)] text-[var(--kb-danger)]"
            >
              <DeleteLayerIcon className="h-4 w-4" />
            </button>
          </div>

          <EditorTextStyleControls
            layer={activeLayer}
            onUpdate={(patch) => onUpdateText(activeLayer.id, patch)}
          />
        </div>
      ) : (
        <p className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-4 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
          Sau khi thêm chữ, kéo lời nhắn đến vị trí bạn muốn trên ảnh.
        </p>
      )}
    </div>
  );
}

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
                  className="flex aspect-square cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2 transition-transform hover:scale-105 hover:border-[var(--kb-strawberry)] active:scale-95"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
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
