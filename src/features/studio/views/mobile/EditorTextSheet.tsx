"use client";

import { AddTextLayerIcon } from "@/components/icons/AddTextLayerIcon";
import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { cn } from "@/lib/utils";
import type { TextLayer } from "../../core/editor-types";
import { EditorTextStyleControls } from "./EditorTextStyleControls";

interface EditorTextSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  textLayers: readonly TextLayer[];
  selectedTextId: string | null;
  onSelectText: (id: string) => void;
  onAddText: () => void;
  onUpdateText: (id: string, patch: Partial<Omit<TextLayer, "id">>) => void;
  onDeleteText: (id: string) => void;
}

export function EditorTextSheet({
  open,
  onOpenChange,
  textLayers,
  selectedTextId,
  onSelectText,
  onAddText,
  onUpdateText,
  onDeleteText,
}: EditorTextSheetProps) {
  const activeLayer =
    textLayers.find((layer) => layer.id === selectedTextId) ??
    textLayers[textLayers.length - 1] ??
    null;

  return (
    <KittySheet
      className="kb-editor-drawer"
      transparentOverlay
      open={open}
      onOpenChange={onOpenChange}
      title="Chữ"
      description="Kéo chữ trên ảnh để di chuyển."
      headerRight={activeLayer && (
        <KittyButton
          variant="primary"
          size="sm"
          leftIcon={<AddTextLayerIcon className="h-3.5 w-3.5" />}
          onClick={onAddText}
        >
          Thêm chữ
        </KittyButton>
      )}
    >
      <div className="space-y-4">
        {textLayers.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {textLayers.map((layer, idx) => {
              const active = activeLayer?.id === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => onSelectText(layer.id)}
                  className={cn(
                    "min-h-9 max-w-[160px] shrink-0 cursor-pointer truncate rounded-[var(--kb-radius-pill)] border px-3 text-xs font-extrabold",
                    active
                      ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)]",
                  )}
                >
                  #{idx + 1}: {layer.text || "(Trống)"}
                </button>
              );
            })}
          </div>
        )}

        {!activeLayer ? (
          <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-5 text-center">
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Chưa có lớp chữ nào trên khung
            </p>
            <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
              Viết tên bạn bè hoặc để lại lời nhắn.
            </p>
            <KittyButton
              variant="primary"
              size="sm"
              className="mt-3"
              leftIcon={<AddTextLayerIcon className="h-4 w-4" />}
              onClick={onAddText}
            >
              Thêm lớp chữ đầu tiên
            </KittyButton>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <input
                  id="kb-editor-text-layer-input"
                  name="editorTextLayer"
                  type="text"
                  maxLength={60}
                  value={activeLayer.text}
                  onChange={(e) =>
                    onUpdateText(activeLayer.id, { text: e.target.value })
                  }
                  placeholder="Viết lời nhắn"
                  aria-label="Nội dung lớp chữ"
                  aria-describedby="kb-mobile-text-counter"
                  className="h-11 min-w-0 flex-1 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-sm font-bold text-[var(--kb-ink-deep)]"
                />
                <button
                  type="button"
                  aria-label="Xóa lớp chữ đang chọn"
                  onClick={() => onDeleteText(activeLayer.id)}
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-danger)]/40 bg-[var(--kb-danger-soft)] text-[var(--kb-danger)]"
                >
                  <DeleteLayerIcon className="h-4 w-4" />
                </button>
              </div>
              <div
                id="kb-mobile-text-counter"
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
        )}
      </div>
    </KittySheet>
  );
}
