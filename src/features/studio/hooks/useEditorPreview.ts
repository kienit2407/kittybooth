"use client";

import { useEffect, useRef, useState } from "react";
import { renderCompositeCanvas } from "../core/canvas-renderer";
import type { StudioFrame } from "../core/studio-types";
import type { EditorAssetsState } from "./useEditorAssets";
import { useEditorStore } from "./useEditorStore";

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
    width: Math.max(1, Math.floor(width)),
    height: Math.max(1, Math.floor(height)),
  };
}

export function useEditorPreview(activeFrame: StudioFrame | null, assets: EditorAssetsState) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const aspectW = activeFrame?.canvasWidth ?? 600;
  const aspectH = activeFrame?.canvasHeight ?? 1500;
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({
    width: 240,
    height: 480,
  });

  const editor = useEditorStore();
  // Show a clean print on entry. Highlight a crop only after an explicit selection.
  useEffect(() => {
    const { selectedTarget, setSelectedTarget } = useEditorStore.getState();
    if (selectedTarget?.kind === "slot") setSelectedTarget(null);
  }, []);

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
    const renderW = Math.max(1, Math.round(aspectW * scale));
    const renderH = Math.max(1, Math.round(aspectH * scale));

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

  return { containerRef, canvasRef, boxSize, highlightedSlotIndex };
}
