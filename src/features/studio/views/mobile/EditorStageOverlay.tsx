"use client";

import { AnimatePresence, motion } from "motion/react";
import { computeStickerDrawSize, stickerImageSize } from "../../core/sticker-geometry";
import { DeleteLayerIcon } from "@/components/icons/DeleteLayerIcon";
import { LayerScaleRotateIcon } from "@/components/icons/LayerScaleRotateIcon";
import { TrashDropZoneIcon } from "@/components/icons/TrashDropZoneIcon";
import { cn } from "@/lib/utils";
import type {
  DateStampConfig,
  SelectedEditorTarget,
  SnapGuide,
  StickerLayer,
  TextLayer,
} from "../../core/editor-types";

interface EditorStageOverlayProps {
  textLayers: readonly TextLayer[];
  stickerLayers: readonly StickerLayer[];
  stickerImages: ReadonlyMap<string, HTMLImageElement>;
  stageSize: { width: number; height: number };
  dateStamp: DateStampConfig;
  selectedTarget: SelectedEditorTarget;
  snapGuides: readonly SnapGuide[];
  draggingLayer: boolean;
  overTrash: boolean;
  trashRef: React.RefObject<HTMLDivElement | null>;
  onStartLayerDrag: (
    e: React.PointerEvent,
    kind: "text" | "sticker",
    layer: TextLayer | StickerLayer,
  ) => void;
  onStartLayerTransform: (
    e: React.PointerEvent,
    kind: "text" | "sticker",
    layer: TextLayer | StickerLayer,
  ) => void;
  onStartDateStampDrag: (e: React.PointerEvent) => void;
  onDeleteLayer: (kind: "text" | "sticker", id: string) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerEnd: (e: React.PointerEvent) => void;
}

export function EditorStageOverlay({
  textLayers,
  stickerLayers,
  stickerImages,
  stageSize,
  dateStamp,
  selectedTarget,
  snapGuides,
  draggingLayer,
  overTrash,
  trashRef,
  onStartLayerDrag,
  onStartLayerTransform,
  onStartDateStampDrag,
  onDeleteLayer,
  onPointerMove,
  onPointerEnd,
}: EditorStageOverlayProps) {
  const showDateHandle = dateStamp.enabled && Boolean(dateStamp.dateText.trim());
  const dateHasCustomPos =
    typeof dateStamp.customX === "number" && typeof dateStamp.customY === "number";
  const dateSelected = selectedTarget?.kind === "date";
  const dateHandleStyle: React.CSSProperties = dateHasCustomPos
    ? {
        left: `${dateStamp.customX! * 100}%`,
        top: `${dateStamp.customY! * 100}%`,
        transform: "translate(-50%, -50%)",
        zIndex: 60,
      }
    : {
        ...(dateStamp.corner.endsWith("right") ? { right: "3.5%" } : { left: "3.5%" }),
        ...(dateStamp.corner.startsWith("top") ? { top: "2%" } : { bottom: "2%" }),
        zIndex: 60,
      };
  return (
    <>
      {/* Snap Alignment Guides */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {snapGuides.map((guide, idx) =>
          guide.axis === "x" ? (
            <div
              key={`${guide.axis}-${guide.position}-${idx}`}
              style={{ left: `${guide.position * 100}%` }}
              className={cn(
                "absolute inset-y-0 w-[1.5px] -translate-x-1/2",
                guide.kind === "center"
                  ? "bg-[var(--kb-strawberry)]"
                  : "border-l border-dashed border-[var(--kb-mint)]",
              )}
            />
          ) : (
            <div
              key={`${guide.axis}-${guide.position}-${idx}`}
              style={{ top: `${guide.position * 100}%` }}
              className={cn(
                "absolute inset-x-0 h-[1.5px] -translate-y-1/2",
                guide.kind === "center"
                  ? "bg-[var(--kb-strawberry)]"
                  : "border-t border-dashed border-[var(--kb-mint)]",
              )}
            />
          ),
        )}
      </div>

      {/* Interactive Hit Handles for Stickers */}
      {stickerLayers.map((layer) => {
        const isSelected =
          selectedTarget?.kind === "sticker" && selectedTarget.id === layer.id;
        const source = stickerImageSize(stickerImages.get(layer.imageUrl));
        const size = computeStickerDrawSize(stageSize.width, stageSize.height, layer.scale, source.width, source.height);

        return (
          <div
            key={layer.id}
            role="button"
            tabIndex={0}
            aria-label={`Nhãn ${layer.name}, kéo để di chuyển`}
            onPointerDown={(e) => onStartLayerDrag(e, "sticker", layer)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            style={{
              left: `${layer.x * 100}%`,
              top: `${layer.y * 100}%`,
              width: Math.max(52, size.width + 4),
              height: Math.max(52, size.height + 4),
              transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
              zIndex: 10 + layer.zIndex,
            }}
            className={cn(
              "absolute touch-none select-none rounded-[var(--kb-radius-control)] transition-shadow",
              isSelected
                ? "cursor-grab active:cursor-grabbing"
                : "cursor-pointer",
            )}
          >
            {isSelected && (
              <>
                <div aria-hidden="true" data-kb-sticker-bounds className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[3px] border-2 border-[var(--kb-strawberry)]" style={{ width: size.width + 4, height: size.height + 4 }} />
                <button
                  type="button"
                  aria-label={`Xóa nhãn ${layer.name}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteLayer("sticker", layer.id);
                  }}
                  className="absolute -top-3 -left-3 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-sm after:absolute after:-top-2 after:right-0 after:bottom-0 after:-left-2"
                >
                  <DeleteLayerIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Kéo để phóng to hoặc xoay nhãn"
                  onPointerDown={(e) => onStartLayerTransform(e, "sticker", layer)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  className="absolute -right-3 -bottom-3 flex size-7 cursor-nwse-resize items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-sm after:absolute after:top-0 after:-right-2 after:-bottom-2 after:left-0"
                >
                  <LayerScaleRotateIcon className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        );
      })}

      {/* Interactive Hit Handles for Text Layers */}
      {textLayers.map((layer) => {
        const isSelected =
          selectedTarget?.kind === "text" && selectedTarget.id === layer.id;
        const estWidthPct = Math.max(
          26,
          Math.min(82, (layer.text.length * 4.2 + 12) * layer.scale),
        );

        return (
          <div
            key={layer.id}
            role="button"
            tabIndex={0}
            aria-label={`Chữ ${layer.text}, kéo để di chuyển`}
            onPointerDown={(e) => onStartLayerDrag(e, "text", layer)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            style={{
              left: `${layer.x * 100}%`,
              top: `${layer.y * 100}%`,
              width: `${estWidthPct}%`,
              height: `${Math.max(9, Math.min(24, 10 * layer.scale))}%`,
              transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
              zIndex: 10 + layer.zIndex,
            }}
            className={cn(
              "absolute touch-none select-none rounded-[var(--kb-radius-control)]",
              isSelected
                ? "cursor-grab border-2 border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-strawberry)]/8 active:cursor-grabbing"
                : "cursor-pointer border border-transparent",
            )}
          >
            {isSelected && (
              <>
                <button
                  type="button"
                  aria-label="Xóa lớp chữ"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteLayer("text", layer.id);
                  }}
                  className="absolute -top-5 -left-5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)] shadow-sm after:absolute after:-top-2 after:right-0 after:bottom-0 after:-left-2"
                >
                  <DeleteLayerIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Kéo để phóng to hoặc xoay chữ"
                  onPointerDown={(e) => onStartLayerTransform(e, "text", layer)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  className="absolute -right-5 -bottom-5 flex size-7 cursor-nwse-resize items-center justify-center rounded-full border border-[var(--kb-surface-card)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-sm after:absolute after:top-0 after:-right-2 after:-bottom-2 after:left-0"
                >
                  <LayerScaleRotateIcon className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        );
      })}

      {/* Interactive Hit Handle for Date Stamp (draggable to avoid frame artwork) */}
      {showDateHandle && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`Tem ngày ${dateStamp.dateText}, kéo để di chuyển`}
          onPointerDown={onStartDateStampDrag}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          style={dateHandleStyle}
          className={cn(
            "absolute min-h-[28px] w-[36%] min-w-[84px] max-w-[160px] touch-none select-none rounded-[var(--kb-radius-pill)]",
            dateSelected
              ? "cursor-grab border-2 border-dashed border-[var(--kb-strawberry)] bg-[var(--kb-strawberry)]/8 active:cursor-grabbing"
              : "cursor-grab border border-transparent active:cursor-grabbing",
          )}
        />
      )}

      {/* Drag-to-Trash Drop Zone */}
      <AnimatePresence>
        {draggingLayer && (
          <motion.div
            ref={trashRef}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: overTrash ? 1.08 : 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ duration: 0.18 }}
            className={cn(
              "pointer-events-none fixed bottom-24 left-1/2 z-[var(--z-popover)] flex -translate-x-1/2 items-center gap-2 rounded-[var(--kb-radius-pill)] border-2 px-4 py-2 text-xs font-black shadow-lg",
              overTrash
                ? "border-[var(--kb-danger-edge)] bg-[var(--kb-danger)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-danger)]/50 bg-[var(--kb-surface-card)] text-[var(--kb-danger)]",
            )}
          >
            <TrashDropZoneIcon className="h-4 w-4" />
            <span>{overTrash ? "Thả tay để xóa!" : "Kéo xuống đây để xóa"}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
