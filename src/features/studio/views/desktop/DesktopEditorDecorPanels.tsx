"use client";

import { AddTextLayerIcon } from "@/components/icons/AddTextLayerIcon";
import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import type {
  DateStampConfig,
  DateStampCorner,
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
        Thêm chữ tiếng Việt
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
              maxLength={40}
              value={activeLayer.text}
              onChange={(e) => onUpdateText(activeLayer.id, { text: e.target.value })}
              placeholder="Nhập lời nhắn tiếng Việt..."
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
          Bấm nút bên trên để thêm chữ tiếng Việt, sau đó kéo trực tiếp lên khung ảnh.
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
            Thử tải lại sticker
          </KittyButton>
        </div>
      ) : !stickerCatalog.loading && stickerCatalog.stickers.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center">
          <KittyMascot expression="peek" size={60} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Chưa có sticker nào khả dụng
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
            Sticker đang dán ({activeStickers.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {activeStickers.map((stk) => (
              <button
                key={stk.id}
                type="button"
                aria-label={`Xóa sticker ${stk.name}`}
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

const DATE_CORNERS: ReadonlyArray<{ id: DateStampCorner; label: string }> = [
  { id: "bottom-right", label: "Góc phải dưới" },
  { id: "bottom-left", label: "Góc trái dưới" },
  { id: "top-right", label: "Góc phải trên" },
  { id: "top-left", label: "Góc trái trên" },
];

const DATE_COLORS = ["#FF8A3D", "#F6C959", "#FFFFFF", "#352824", "#EE6C7F"] as const;

export function DesktopDateStampPanel({
  dateStamp,
  onUpdateDateStamp,
}: {
  dateStamp: DateStampConfig;
  onUpdateDateStamp: (patch: Partial<DateStampConfig>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <div>
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Đóng dấu ngày chụp kiểu film
          </p>
          <p className="kb-tabular text-[11px] font-bold text-[var(--kb-ink-soft)]">
            {dateStamp.dateText}
          </p>
        </div>
        <KittySwitch
          checked={dateStamp.enabled}
          ariaLabel="Bật hoặc tắt dấu ngày chụp kiểu film"
          onCheckedChange={(enabled) => onUpdateDateStamp({ enabled })}
        />
      </div>

      {dateStamp.enabled && (
        <>
          <div className="space-y-1.5">
            <label
              htmlFor="kb-desktop-date-text"
              className="block text-xs font-black text-[var(--kb-ink-deep)]"
            >
              Nội dung ngày chụp
            </label>
            <input
              id="kb-desktop-date-text"
              name="dateStampText"
              type="text"
              maxLength={16}
              value={dateStamp.dateText}
              onChange={(e) => onUpdateDateStamp({ dateText: e.target.value })}
              className="kb-tabular h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)]"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Vị trí dấu ngày</p>
            <div className="grid grid-cols-2 gap-1.5">
              {DATE_CORNERS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => onUpdateDateStamp({ corner: pos.id })}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 text-left text-xs font-extrabold",
                    dateStamp.corner === pos.id
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
                  )}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">Màu chữ ngày</p>
            <div className="flex items-center gap-2">
              {DATE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Chọn màu ngày ${hex}`}
                  onClick={() => onUpdateDateStamp({ color: hex })}
                  className={cn(
                    "h-8 w-8 cursor-pointer rounded-full border-2",
                    dateStamp.color === hex
                      ? "scale-110 border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                      : "border-[var(--kb-ink-line-strong)]",
                  )}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
