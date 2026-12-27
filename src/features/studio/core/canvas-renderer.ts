import type { FrameSlot } from "@/lib/frame-slot-schema";
import {
  defaultFontFamilyResolver,
  drawBasicFrameBackground,
  drawDateStampLayer,
  drawStickerLayer,
  drawTextLayer,
  type FontFamilyResolver,
} from "./canvas-decorations";
import { buildCanvasFilterString, getFilterTintOverlay } from "./color-filters";
import {
  clampSlotTransform,
  DEFAULT_SLOT_TRANSFORM,
  isBasicFrameCategory,
  type BasicFrameBackground,
  type ColorFilterId,
  type DateStampConfig,
  type SlotTransform,
  type StickerLayer,
  type TextLayer,
} from "./editor-types";
import type { StudioFrame } from "./studio-types";

/** 2.5% bleed on slot width & height per docs/FRAME_ENGINE_SPEC.md */
export const SLOT_BLEED_FACTOR = 1.025;

export interface SlotDrawGeometry {
  readonly cx: number;
  readonly cy: number;
  readonly rotationRad: number;
  readonly photoRotationRad: number;
  readonly clipW: number;
  readonly clipH: number;
  readonly drawX: number;
  readonly drawY: number;
  readonly drawW: number;
  readonly drawH: number;
}

/**
 * Pure geometry math for Pass 1 (Layer 1 — Tilted Slot with 2.5% bleed,
 * object-fit: cover, zoom, and bounded panX/panY).
 */
export function computeSlotDrawGeometry(params: {
  slot: FrameSlot;
  canvasWidth: number;
  canvasHeight: number;
  imageWidth: number;
  imageHeight: number;
  transform?: SlotTransform;
  bleedFactor?: number;
}): SlotDrawGeometry {
  const {
    slot,
    canvasWidth,
    canvasHeight,
    imageWidth,
    imageHeight,
    bleedFactor = SLOT_BLEED_FACTOR,
  } = params;

  const transform = clampSlotTransform(params.transform ?? DEFAULT_SLOT_TRANSFORM);
  const cx = (slot.x + slot.w / 2) * canvasWidth;
  const cy = (slot.y + slot.h / 2) * canvasHeight;
  const rotationRad = (slot.rotation * Math.PI) / 180;
  const photoRotationRad = (transform.rotation * Math.PI) / 180;

  const clipW = slot.w * canvasWidth * bleedFactor;
  const clipH = slot.h * canvasHeight * bleedFactor;

  const safeImgW = Math.max(1, imageWidth);
  const safeImgH = Math.max(1, imageHeight);
  const cosA = Math.abs(Math.cos(photoRotationRad));
  const sinA = Math.abs(Math.sin(photoRotationRad));
  const neededW = clipW * cosA + clipH * sinA;
  const neededH = clipW * sinA + clipH * cosA;
  const coverScale = Math.max(neededW / safeImgW, neededH / safeImgH) * transform.zoom;

  const drawW = safeImgW * coverScale;
  const drawH = safeImgH * coverScale;

  const maxOffsetX = Math.max(0, (drawW - neededW) / 2);
  const maxOffsetY = Math.max(0, (drawH - neededH) / 2);

  const offsetX = transform.panX * maxOffsetX;
  const offsetY = transform.panY * maxOffsetY;

  return {
    cx,
    cy,
    rotationRad,
    photoRotationRad,
    clipW,
    clipH,
    drawX: -drawW / 2 + offsetX,
    drawY: -drawH / 2 + offsetY,
    drawW,
    drawH,
  };
}

export interface LoadedImageSource {
  readonly source: CanvasImageSource;
  readonly width: number;
  readonly height: number;
}

export interface RenderCompositeParams {
  readonly width: number;
  readonly height: number;
  readonly frame: StudioFrame | null;
  readonly frameImage: CanvasImageSource | null;
  readonly slotAssignments: Readonly<Record<number, string>>;
  readonly slotTransforms: Readonly<Record<number, SlotTransform>>;
  readonly shotImagesById: ReadonlyMap<string, LoadedImageSource>;
  readonly basicBg: BasicFrameBackground;
  readonly filterId: ColorFilterId;
  readonly filterIntensity: number;
  readonly dateStamp: DateStampConfig;
  readonly textLayers: readonly TextLayer[];
  readonly stickerLayers: readonly StickerLayer[];
  readonly stickerImagesByUrl: ReadonlyMap<string, CanvasImageSource>;
  readonly resolveFont?: FontFamilyResolver;
  readonly highlightedSlotIndex?: number | null;
}

interface TintedFrameCacheEntry {
  canvas: HTMLCanvasElement;
  frameImage: CanvasImageSource;
  width: number;
  height: number;
  color: string;
  pattern: BasicFrameBackground["pattern"];
  patternColor: string;
}

let cachedTintedBasicFrame: TintedFrameCacheEntry | null = null;

function createTintedBasicFrame(
  frameImage: CanvasImageSource,
  width: number,
  height: number,
  basicBg: BasicFrameBackground,
): CanvasImageSource {
  if (typeof document === "undefined") return frameImage;

  if (
    cachedTintedBasicFrame &&
    cachedTintedBasicFrame.frameImage === frameImage &&
    cachedTintedBasicFrame.width === width &&
    cachedTintedBasicFrame.height === height &&
    cachedTintedBasicFrame.color === basicBg.color &&
    cachedTintedBasicFrame.pattern === basicBg.pattern &&
    cachedTintedBasicFrame.patternColor === basicBg.patternColor
  ) {
    return cachedTintedBasicFrame.canvas;
  }

  const buffer = cachedTintedBasicFrame?.canvas ?? document.createElement("canvas");
  if (buffer.width !== width || buffer.height !== height) {
    buffer.width = width;
    buffer.height = height;
  }
  const bctx = buffer.getContext("2d");
  if (!bctx) return frameImage;

  bctx.globalCompositeOperation = "source-over";
  bctx.clearRect(0, 0, width, height);
  bctx.drawImage(frameImage, 0, 0, width, height);
  bctx.globalCompositeOperation = "source-in";
  drawBasicFrameBackground(bctx, width, height, basicBg);
  bctx.globalCompositeOperation = "source-over";

  cachedTintedBasicFrame = {
    canvas: buffer,
    frameImage,
    width,
    height,
    color: basicBg.color,
    pattern: basicBg.pattern,
    patternColor: basicBg.patternColor,
  };
  return buffer;
}

/**
 * Renders the complete KittyBooth composite strictly following the 3-Pass order
 * in docs/FRAME_ENGINE_SPEC.md:
 *   Pass 0: Optional Basic Frame pastel/pattern background
 *   Pass 1: Clipped & rotated photos inside tilted slots (2.5% bleed + filter)
 *   Pass 2: Raw transparent PNG frame overlay on top (tinted cleanly for Basic)
 *   Pass 3: Date Stamp, Vietnamese Aa text layers, and Stickers in z-order
 */
export function renderCompositeCanvas(
  ctx: CanvasRenderingContext2D,
  params: RenderCompositeParams,
): void {
  const {
    width,
    height,
    frame,
    frameImage,
    slotAssignments,
    slotTransforms,
    shotImagesById,
    basicBg,
    filterId,
    filterIntensity,
    dateStamp,
    textLayers,
    stickerLayers,
    stickerImagesByUrl,
    resolveFont = defaultFontFamilyResolver,
    highlightedSlotIndex = null,
  } = params;

  ctx.clearRect(0, 0, width, height);

  const applyCustomBasicBg = isBasicFrameCategory(frame) && basicBg.enabled;

  // Pass 0: Base surface / Basic Frame custom pastel or pattern background
  if (applyCustomBasicBg) {
    drawBasicFrameBackground(ctx, width, height, basicBg);
  } else {
    ctx.fillStyle = "#FFFEFA";
    ctx.fillRect(0, 0, width, height);
  }

  const filterCss = buildCanvasFilterString(filterId, filterIntensity);
  const tintOverlay = getFilterTintOverlay(filterId, filterIntensity);
  const slots = frame?.slots ?? [];

  // Pass 1: Layer 1 — Clipped & Rotated Photos per Slot
  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i];
    if (!slot) continue;

    const assignedShotId = slotAssignments[i];
    const loadedShot = assignedShotId ? shotImagesById.get(assignedShotId) : undefined;
    const transform = slotTransforms[i] ?? DEFAULT_SLOT_TRANSFORM;

    const geom = computeSlotDrawGeometry({
      slot,
      canvasWidth: width,
      canvasHeight: height,
      imageWidth: loadedShot?.width ?? 1000,
      imageHeight: loadedShot?.height ?? 1000,
      transform,
    });

    ctx.save();
    ctx.translate(geom.cx, geom.cy);
    ctx.rotate(geom.rotationRad);

    ctx.beginPath();
    ctx.rect(-geom.clipW / 2, -geom.clipH / 2, geom.clipW, geom.clipH);
    ctx.clip();

    if (loadedShot) {
      ctx.filter = filterCss;
      if (geom.photoRotationRad !== 0) {
        ctx.rotate(geom.photoRotationRad);
      }
      ctx.drawImage(
        loadedShot.source,
        geom.drawX,
        geom.drawY,
        geom.drawW,
        geom.drawH,
      );
      ctx.filter = "none";

      if (tintOverlay) {
        ctx.save();
        ctx.globalAlpha = tintOverlay.alpha;
        ctx.globalCompositeOperation = tintOverlay.composite;
        ctx.fillStyle = tintOverlay.color;
        ctx.fillRect(-geom.clipW / 2, -geom.clipH / 2, geom.clipW, geom.clipH);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#F5ECDC";
      ctx.fillRect(-geom.clipW / 2, -geom.clipH / 2, geom.clipW, geom.clipH);
      ctx.fillStyle = "#9E8E86";
      ctx.font = `800 ${Math.max(16, Math.round(Math.min(geom.clipW, geom.clipH) * 0.16))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`Ô #${i + 1}`, 0, 0);
    }

    ctx.restore();
  }

  // Pass 2: Layer 2 — Transparent PNG Frame Overlay on top
  if (frameImage) {
    const resolvedFrame = applyCustomBasicBg
      ? createTintedBasicFrame(frameImage, width, height, basicBg)
      : frameImage;
    ctx.drawImage(resolvedFrame, 0, 0, width, height);
  }

  // Optional editor selection outline for active slot (preview only, never export)
  if (highlightedSlotIndex !== null && slots[highlightedSlotIndex]) {
    const slot = slots[highlightedSlotIndex]!;
    const cx = (slot.x + slot.w / 2) * width;
    const cy = (slot.y + slot.h / 2) * height;
    const slotW = slot.w * width;
    const slotH = slot.h * height;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((slot.rotation * Math.PI) / 180);
    ctx.strokeStyle = "#EE6C7F";
    ctx.lineWidth = Math.max(3, Math.round(Math.min(width, height) * 0.006));
    ctx.setLineDash([10, 6]);
    ctx.strokeRect(-slotW / 2, -slotH / 2, slotW, slotH);
    ctx.restore();
  }

  // Pass 3: Layer 3 — Vietnamese Aa Text + Stickers in z-order, then Date Stamp on topmost layer
  const orderedDecorations: Array<
    | { readonly kind: "text"; readonly zIndex: number; readonly layer: TextLayer }
    | { readonly kind: "sticker"; readonly zIndex: number; readonly layer: StickerLayer }
  > = [
    ...textLayers.map((layer) => ({
      kind: "text" as const,
      zIndex: layer.zIndex,
      layer,
    })),
    ...stickerLayers.map((layer) => ({
      kind: "sticker" as const,
      zIndex: layer.zIndex,
      layer,
    })),
  ].sort((a, b) => a.zIndex - b.zIndex);

  for (const item of orderedDecorations) {
    if (item.kind === "text") {
      drawTextLayer(ctx, width, height, item.layer, resolveFont);
    } else {
      drawStickerLayer(
        ctx,
        width,
        height,
        item.layer,
        stickerImagesByUrl.get(item.layer.imageUrl),
      );
    }
  }

  drawDateStampLayer(ctx, width, height, dateStamp);
}
