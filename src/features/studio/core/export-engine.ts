import { renderCompositeCanvas, type RenderCompositeParams } from "./canvas-renderer";
import { formatKittyBoothFilename, type StudioFrame, type StudioShot } from "./studio-types";

export const HD_EXPORT_SCALE = 2;
export const HD_EXPORT_MAX_SIDE = 3200;
export const THUMBNAIL_MAX_SIDE = 480;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

export interface PixelDimensions {
  readonly width: number;
  readonly height: number;
  readonly appliedScale: number;
}

export interface RenderedExportAsset {
  readonly blob: Blob;
  readonly width: number;
  readonly height: number;
  readonly filename: string;
  readonly canvas: HTMLCanvasElement;
}

/**
 * Strictly verifies that both a valid loaded frame AND at least one captured/uploaded
 * photo assigned to a slot exist before allowing print/export.
 */
export function canPrintEditorSession(params: {
  activeFrame: StudioFrame | null;
  frameImage: HTMLImageElement | null;
  frameLoading: boolean;
  frameCorsError: boolean;
  shots: readonly Pick<StudioShot, "id">[];
  slotAssignments: Readonly<Record<number, string>>;
}): boolean {
  if (
    !params.activeFrame ||
    !params.frameImage ||
    params.frameLoading ||
    params.frameCorsError
  ) {
    return false;
  }
  if (params.shots.length === 0) return false;
  const shotIds = new Set(params.shots.map((s) => s.id));
  return Object.values(params.slotAssignments).some((id) => shotIds.has(id));
}

/**
 * Verifies the 8-byte PNG file signature (magic bytes).
 */
export function isPngMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < PNG_SIGNATURE.length) return false;
  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return false;
  }
  return true;
}

/**
 * Releases a temporary HTMLCanvasElement's GPU/RAM backing store immediately.
 */
export function releaseCanvasMemory(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}

/**
 * Computes HD export pixel dimensions preserving exact source aspect ratio
 * while respecting a mobile-safe Canvas max-side cap (default 3200px).
 */
export function computeHdDimensions(
  srcWidth: number,
  srcHeight: number,
  targetScale = HD_EXPORT_SCALE,
  maxSide = HD_EXPORT_MAX_SIDE,
): PixelDimensions {
  const safeW = Number.isFinite(srcWidth) ? Math.max(1, Math.round(srcWidth)) : 1;
  const safeH = Number.isFinite(srcHeight) ? Math.max(1, Math.round(srcHeight)) : 1;
  const safeScale = Number.isFinite(targetScale) && targetScale > 0 ? targetScale : 1;
  const safeMaxSide = Number.isFinite(maxSide) ? Math.max(64, Math.round(maxSide)) : HD_EXPORT_MAX_SIDE;

  const longest = Math.max(safeW, safeH);
  const clampedScale = Math.min(safeScale, safeMaxSide / longest);
  const effectiveScale = Math.max(Math.min(1, safeMaxSide / longest), clampedScale);

  const width = Math.max(1, Math.round(safeW * effectiveScale));
  const height = Math.max(1, Math.round(safeH * effectiveScale));

  return {
    width,
    height,
    appliedScale: width / safeW,
  };
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/webp" | "image/jpeg" = "image/png",
  quality = 0.94,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error("Trình duyệt không thể đóng gói ảnh xuất từ Canvas."));
      },
      type,
      quality,
    );
  });
}

/**
 * Bakes the full 3-pass composite at 2x HD resolution (capped safely at 3200px)
 * and returns a PNG Blob named KittyBooth_YYYYMMDD_HHmmss.png.
 */
export async function renderHdExportCanvas(
  params: Omit<RenderCompositeParams, "width" | "height" | "highlightedSlotIndex">,
  options?: {
    scale?: number;
    maxSide?: number;
    date?: Date;
  },
): Promise<RenderedExportAsset> {
  const srcW = params.frame?.canvasWidth ?? 900;
  const srcH = params.frame?.canvasHeight ?? 1600;
  const dims = computeHdDimensions(
    srcW,
    srcH,
    options?.scale ?? HD_EXPORT_SCALE,
    options?.maxSide ?? HD_EXPORT_MAX_SIDE,
  );

  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    releaseCanvasMemory(canvas);
    throw new Error("Không thể khởi tạo Canvas 2D để xuất ảnh HD.");
  }

  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    renderCompositeCanvas(ctx, {
      ...params,
      width: dims.width,
      height: dims.height,
      highlightedSlotIndex: null,
    });

    const blob = await canvasToBlob(canvas, "image/png", 1);
    return {
      blob,
      width: dims.width,
      height: dims.height,
      filename: formatKittyBoothFilename("png", options?.date),
      canvas,
    };
  } catch (err) {
    releaseCanvasMemory(canvas);
    throw err;
  }
}

/**
 * Generates a lightweight thumbnail Blob (WebP with PNG fallback) for instant
 * IndexedDB Gallery grid rendering, releasing its temporary canvas right away.
 */
export async function createThumbnailBlob(
  source: HTMLCanvasElement | HTMLImageElement,
  maxSide = THUMBNAIL_MAX_SIDE,
): Promise<Blob> {
  const srcW =
    source instanceof HTMLCanvasElement ? source.width : source.naturalWidth || source.width;
  const srcH =
    source instanceof HTMLCanvasElement ? source.height : source.naturalHeight || source.height;

  const dims = computeHdDimensions(srcW, srcH, 1, maxSide);
  const thumbCanvas = document.createElement("canvas");
  thumbCanvas.width = dims.width;
  thumbCanvas.height = dims.height;

  try {
    const ctx = thumbCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Không thể tạo ảnh thu nhỏ cho thư viện.");
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, dims.width, dims.height);

    try {
      return await canvasToBlob(thumbCanvas, "image/webp", 0.82);
    } catch {
      return await canvasToBlob(thumbCanvas, "image/png", 0.9);
    }
  } finally {
    releaseCanvasMemory(thumbCanvas);
  }
}

export function loadBlobAsImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không thể đọc dữ liệu ảnh đã lưu."));
    };
    img.src = url;
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60_000);
}
