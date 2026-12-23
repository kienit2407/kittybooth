"use client";

import { AddTextLayerIcon } from "@/components/icons/AddTextLayerIcon";
import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import type { TextLayer } from "../../core/editor-types";
import { EditorTextStyleControls } from "../mobile/EditorTextStyleControls";

export { DesktopStickerPanel } from "./DesktopStickerPanel";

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
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <input
                id="kb-desktop-editor-text-input"
                name="editorTextLayer"
                type="text"
                maxLength={60}
                value={activeLayer.text}
                onChange={(e) => onUpdateText(activeLayer.id, { text: e.target.value })}
                aria-label="Lời nhắn"
                aria-describedby="kb-desktop-text-counter"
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
            <div
              id="kb-desktop-text-counter"
              className="flex items-center justify-between px-0.5 text-[11px] font-bold"
            >
              <span
                className={
                  activeLayer.text.length >= 60
                    ? "text-[var(--kb-strawberry-deep)]"
                    : "text-[var(--kb-ink-soft)]"
                }
              >
                {activeLayer.text.length >= 60
                  ? "Đã đạt giới hạn 60 ký tự"
                  : "Tối đa 60 ký tự"}
              </span>
              <span
                className={cn(
                  "kb-tabular",
                  activeLayer.text.length >= 60
                    ? "font-extrabold text-[var(--kb-strawberry-deep)]"
                    : "text-[var(--kb-ink-soft)]",
                )}
              >
                {activeLayer.text.length}/60
              </span>
            </div>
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
