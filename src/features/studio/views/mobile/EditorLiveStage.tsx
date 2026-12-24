"use client";

import { useRef } from "react";
import { KittyLoader } from "@/components/ui/KittyLoader";
import { useEditorPreview } from "../../hooks/useEditorPreview";
import type { StudioFrame } from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { EditorStageOverlay } from "./EditorStageOverlay";
import { useEditorStageGestures } from "./useEditorStageGestures";

interface EditorLiveStageProps {
  activeFrame: StudioFrame | null;
  assets: EditorAssetsState;
  onQuickOpenSlots: () => void;
  onShootMore?: () => void;
}

export function EditorLiveStage({
  activeFrame,
  assets,
  onQuickOpenSlots,
  onShootMore,
}: EditorLiveStageProps) {
  const { containerRef, canvasRef, boxSize, highlightedSlotIndex } = useEditorPreview(activeFrame, assets);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const trashRef = useRef<HTMLDivElement | null>(null);

  const editor = useEditorStore();
  const gestures = useEditorStageGestures({
    activeFrame,
    stageRectRef: stageBoxRef,
    trashRef,
  });

  const slotCount = activeFrame?.slots.length ?? 0;
  let emptySlotCount = 0;
  for (let i = 0; i < slotCount; i += 1) {
    if (!editor.slotAssignments[i]) emptySlotCount += 1;
  }
  const assignments = Object.values(editor.slotAssignments);
  const hasRepeatedShot = assignments.length > new Set(assignments).size;

  return (
    <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-3 py-2.5">
      {assets.frameCorsError && (
        <div
          role="status"
          className="mb-2 flex w-full max-w-[380px] items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-warning)]/45 bg-[var(--kb-warning-soft)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--kb-ink-deep)]"
        >
          <span>Chưa tải được khung này.</span>
          <button
            type="button"
            onClick={assets.retryFrameLoad}
            className="shrink-0 cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--kb-strawberry-deep)] shadow-xs hover:bg-[var(--kb-paper)]"
          >
            Thử lại
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        className="relative flex min-h-0 w-full flex-1 items-center justify-center"
      >
        <div
          ref={stageBoxRef}
          onPointerDown={gestures.onStagePointerDown}
          onPointerMove={gestures.onPointerMove}
          onPointerUp={gestures.onPointerEnd}
          onPointerCancel={gestures.onPointerEnd}
          onLostPointerCapture={gestures.onPointerEnd}
          style={{ width: boxSize.width, height: boxSize.height }}
          className="relative shrink-0 touch-none overflow-hidden rounded-[6px] bg-[var(--kb-surface-card)] ring-1 ring-[var(--kb-ink-line)] shadow-[var(--kb-shadow-card)]"
        >
          <canvas
            ref={canvasRef}
            aria-label="Bản xem trước ảnh ghép KittyBooth"
            className="block h-full w-full"
          />

          <EditorStageOverlay
            textLayers={editor.textLayers}
            stickerLayers={editor.stickerLayers}
            stickerImages={assets.stickerImagesByUrl}
            stageSize={boxSize}
            dateStamp={editor.dateStamp}
            selectedTarget={editor.selectedTarget}
            snapGuides={gestures.snapGuides}
            draggingLayer={gestures.draggingLayer}
            overTrash={gestures.overTrash}
            trashRef={trashRef}
            onStartLayerDrag={gestures.startLayerDrag}
            onStartLayerTransform={gestures.startLayerTransform}
            onStartDateStampDrag={gestures.startDateStampDrag}
            onDeleteLayer={gestures.deleteLayerWithUndo}
            onPointerMove={gestures.onPointerMove}
            onPointerEnd={gestures.onPointerEnd}
          />
        </div>

        {assets.frameLoading && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4">
            <KittyLoader
              variant="pill"
              expression="happy"
              label="Đang nạp khung"
            />
          </div>
        )}
      </div>

      <div className="kb-editor-hint mt-1.5 flex min-h-9 shrink-0 flex-wrap items-center justify-center gap-2 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
        {emptySlotCount > 0 && onShootMore ? (
          <button
            type="button"
            onClick={onShootMore}
            className="min-h-10 cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry)] px-4 text-xs font-extrabold text-[var(--kb-strawberry-fg)] shadow-[0_3px_0_var(--kb-strawberry-deep)] transition-transform hover:-translate-y-0.5 active:translate-y-[1px]"
          >
            Chụp thêm {emptySlotCount} tấm nữa để đủ khung
          </button>
        ) : highlightedSlotIndex !== null ? (
          <button
            type="button"
            onClick={onQuickOpenSlots}
            className="min-h-10 cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-butter-deep)]/40 bg-[var(--kb-butter-soft)] px-4 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-butter-deep)] transition-transform hover:bg-[var(--kb-butter)] active:translate-y-[1px]"
          >
            Đổi ảnh hoặc căn lại Ô {highlightedSlotIndex + 1}
          </button>
        ) : (
          <span>
            {hasRepeatedShot
              ? "Có ảnh lặp lại. Chọn Ô ảnh để thay."
              : "Chọn ô để đổi ảnh, kéo để căn lại"}
          </span>
        )}

        {emptySlotCount === 0 && onShootMore && (
          <button
            type="button"
            onClick={onShootMore}
            className="min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-transform hover:-translate-y-0.5 active:translate-y-[1px]"
          >
            + Chụp thêm ảnh
          </button>
        )}
      </div>
    </main>
  );
}
