import type { FrameSlot } from "@/lib/frame-slot-schema";
import { boothPrint } from "./booth-layout";
import type { StudioFrame } from "./studio-types";

const MAX_CUSTOM_FRAME_BYTES = 12 * 1024 * 1024;
const ANALYSIS_MAX_SIDE = 240;

function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, "").trim() || "Khung riêng";
}

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không thể đọc ảnh PNG này."));
    img.src = url;
  });
}

/**
 * Lightweight browser-side BFS detector for transparent photo windows in a custom PNG frame.
 * Falls back cleanly to standard 1x4 or 2x2 slot layout if no interior transparent regions are found.
 */
function detectTransparentSlots(img: HTMLImageElement): FrameSlot[] {
  const natW = Math.max(1, img.naturalWidth);
  const natH = Math.max(1, img.naturalHeight);
  const scale = Math.min(1, ANALYSIS_MAX_SIDE / Math.max(natW, natH));
  const w = Math.max(16, Math.round(natW * scale));
  const h = Math.max(16, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return fallbackSlots(natW, natH);

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const totalPixels = w * h;
  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  const boxes: Array<{ x: number; y: number; w: number; h: number }> = [];

  for (let start = 0; start < totalPixels; start += 1) {
    if (visited[start] || data[start * 4 + 3]! >= 32) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visited[start] = 1;

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    let area = 0;
    let touchesEdge = false;

    while (head < tail) {
      const idx = queue[head++]!;
      const px = idx % w;
      const py = (idx - px) / w;
      area += 1;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (px === 0 || py === 0 || px === w - 1 || py === h - 1) {
        touchesEdge = true;
      }

      const neighbors = [
        px > 0 ? idx - 1 : -1,
        px + 1 < w ? idx + 1 : -1,
        py > 0 ? idx - w : -1,
        py + 1 < h ? idx + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !visited[n] && data[n * 4 + 3]! < 32) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    if (!touchesEdge && area / totalPixels >= 0.025) {
      boxes.push({
        x: minX / w,
        y: minY / h,
        w: (maxX - minX + 1) / w,
        h: (maxY - minY + 1) / h,
      });
    }
  }

  if (boxes.length === 0 || boxes.length > 8) {
    return fallbackSlots(natW, natH);
  }

  // Sort reading order: top-to-bottom rows, left-to-right within each row
  boxes.sort((a, b) => (Math.abs(a.y - b.y) > 0.08 ? a.y - b.y : a.x - b.x));
  return boxes.map((box, index) => ({
    index,
    x: Number(box.x.toFixed(4)),
    y: Number(box.y.toFixed(4)),
    w: Number(box.w.toFixed(4)),
    h: Number(box.h.toFixed(4)),
    rotation: 0,
  }));
}

function fallbackSlots(width: number, height: number): FrameSlot[] {
  const preset = width / Math.max(1, height) < 0.5 ? "1x4" : "2x2";
  return [...boothPrint(preset).slots];
}

export async function createLocalCustomFrame(file: File): Promise<StudioFrame> {
  const isPng =
    file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
  if (!isPng) {
    throw new Error("Vui lòng chọn file khung định dạng .PNG có nền trong suốt.");
  }
  if (file.size > MAX_CUSTOM_FRAME_BYTES) {
    throw new Error("File khung tối đa 12MB. Hãy nén nhẹ rồi thử lại.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(objectUrl);
    const slots = detectTransparentSlots(img);
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    return {
      id: -Date.now(),
      sourceFilename: file.name,
      name: stripExtension(file.name),
      frameShape: "custom",
      layoutType: ratio < 0.5 ? "1x4" : slots.length === 6 ? "2x3" : "2x2",
      imageUrl: objectUrl,
      thumbnailUrl: objectUrl,
      canvasWidth: img.naturalWidth,
      canvasHeight: img.naturalHeight,
      slots,
      slotCount: slots.length,
      isPro: false,
      isVerified: true,
      category: {
        id: 0,
        name: "Khung riêng",
        slug: "custom-local",
      },
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
