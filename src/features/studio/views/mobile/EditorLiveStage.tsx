"use client";

import { useEffect, useRef, useState } from "react";
import { renderCompositeCanvas } from "../../core/canvas-renderer";
import type { StudioFrame } from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { EditorStageOverlay } from "./EditorStageOverlay";
import { useEditorStageGestures } from "./useEditorStageGestures";

interface EditorLiveStageProps {
  activeFrame: StudioFrame | null;
  assets: EditorAssetsState;
  onQuickOpenSlots: () => void;
}

function fitAspectRect(
  availW: number,
  availH: number,
  aspectW: number,
  aspectH: number,
): { width: number; height: number } {
  if (availW <= 0 || availH <= 0) return { width: 240, height: 360 };
  const ratio = aspectW / Math.max(1, aspectH);
  let width = availW;
  let height = width / ratio;
  if (height > availH) {
    height = availH;
    width = height * ratio;
  }
  return {
    width: Math.max(120, Math.floor(width)),
    height: Math.max(120, Math.floor(height)),
  };
}

export function EditorLiveStage({
  activeFrame,
  assets,
  onQuickOpenSlots,
}: EditorLiveStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const trashRef = useRef<HTMLDivElement | null>(null);

  const aspectW = activeFrame?.canvasWidth ?? 600;
  const aspectH = activeFrame?.canvasHeight ?? 1500;
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({
    width: 240,
    height: 480,
  });

  const editor = useEditorStore();
  const gestures = useEditorStageGestures({
    activeFrame,
    stageRectRef: stageBoxRef,
    trashRef,
  });

  const highlightedSlotIndex =
    editor.selectedTarget?.kind === "slot"
      ? editor.selectedTarget.slotIndex
      : null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const recalc = () => {
      const rect = el.getBoundingClientRect();
      setBoxSize(fitAspectRect(rect.width, rect.height, aspectW, aspectH));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectH, aspectW]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const previewMax = 960;
    const scale = Math.min(1, previewMax / Math.max(aspectW, aspectH));
    const renderW = Math.max(240, Math.round(aspectW * scale));
    const renderH = Math.max(240, Math.round(aspectH * scale));

    if (canvas.width !== renderW || canvas.height !== renderH) {
      canvas.width = renderW;
      canvas.height = renderH;
    }

    const rafId = window.requestAnimationFrame(() => {
      renderCompositeCanvas(ctx, {
        width: renderW,
        height: renderH,
        frame: activeFrame,
        frameImage: assets.frameImage,
        slotAssignments: editor.slotAssignments,
        slotTransforms: editor.slotTransforms,
        shotImagesById: assets.shotImagesById,
        basicBg: editor.basicBg,
        filterId: editor.activeFilterId,
        filterIntensity: editor.filterIntensity,
        dateStamp: editor.dateStamp,
        textLayers: editor.textLayers,
        stickerLayers: editor.stickerLayers,
        stickerImagesByUrl: assets.stickerImagesByUrl,
        resolveFont: assets.resolveCanvasFont,
        highlightedSlotIndex,
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [
    activeFrame,
    aspectH,
    aspectW,
    assets.assetsVersion,
    assets.frameImage,
    assets.resolveCanvasFont,
    assets.shotImagesById,
    assets.stickerImagesByUrl,
    editor.activeFilterId,
    editor.basicBg,
    editor.dateStamp,
    editor.filterIntensity,
    editor.slotAssignments,
    editor.slotTransforms,
    editor.stickerLayers,
    editor.textLayers,
    highlightedSlotIndex,
  ]);

  return (
    <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-3 py-2.5">
      {assets.frameCorsError && (
        <div
          role="status"
          className="mb-2 w-full max-w-[340px] rounded-[var(--kb-radius-control)] border border-[var(--kb-warning)]/40 bg-[var(--kb-warning-soft)] px-3 py-1.5 text-center text-[11px] font-extrabold text-[var(--kb-ink-deep)]"
        >
          Khung PNG tạm lỗi tải CORS — ảnh các ô vẫn đang chỉnh bình thường.
        </div>
      )}

      <div
        ref={containerRef}
        className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
      >
        <div
          ref={stageBoxRef}
          onPointerDown={gestures.onStagePointerDown}
          onPointerMove={gestures.onPointerMove}
          onPointerUp={gestures.onPointerEnd}
          onPointerCancel={gestures.onPointerEnd}
          onLostPointerCapture={gestures.onPointerEnd}
          style={{ width: boxSize.width, height: boxSize.height }}
          className="relative shrink-0 touch-none overflow-hidden rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]"
        >
          <canvas
            ref={canvasRef}
            aria-label="Bản xem trước ảnh ghép KittyBooth"
            className="block h-full w-full"
          />

          {assets.frameLoading && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--kb-surface-card)]/45 backdrop-blur-[1px]">
              <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-3 py-1 text-xs font-black text-[var(--kb-ink-deep)] shadow-sm">
                Đang nạp khung...
              </span>
            </div>
          )}

          <EditorStageOverlay
            textLayers={editor.textLayers}
            stickerLayers={editor.stickerLayers}
            selectedTarget={editor.selectedTarget}
            snapGuides={gestures.snapGuides}
            draggingLayer={gestures.draggingLayer}
            overTrash={gestures.overTrash}
            trashRef={trashRef}
            onStartLayerDrag={gestures.startLayerDrag}
            onStartLayerTransform={gestures.startLayerTransform}
            onDeleteLayer={gestures.deleteLayerWithUndo}
            onPointerMove={gestures.onPointerMove}
            onPointerEnd={gestures.onPointerEnd}
          />
        </div>
      </div>

      <div className="mt-2 flex shrink-0 items-center justify-center">
        {highlightedSlotIndex !== null ? (
          <button
            type="button"
            onClick={onQuickOpenSlots}
            className="cursor-pointer rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 py-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)] shadow-xs"
          >
            Đang chọn{" "}
            <strong className="text-[var(--kb-strawberry-deep)]">
              Ô #{highlightedSlotIndex + 1}
            </strong>{" "}
            • Kéo để căn ảnh hoặc chạm để đổi tấm
          </button>
        ) : (
          <span className="rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper)] px-3 py-1 text-[11px] font-bold text-[var(--kb-ink-soft)]">
            Chạm ô ảnh để căn • Kéo chữ &amp; sticker trực tiếp lên khung
          </span>
        )}
      </div>
    </main>
  );
}
