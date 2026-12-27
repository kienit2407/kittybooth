import type { GalleryCaptureRecord } from "../gallery-db";
import { createThumbnailBlob, loadBlobAsImage, releaseCanvasMemory } from "../export-engine";
import { STACK_IMPORT_PREFIX } from "./stack-album";

export async function importStackPhoto(file: File): Promise<GalleryCaptureRecord> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type) || file.size === 0 || file.size > 20 * 1024 * 1024) {
    throw new Error("Chọn ảnh JPG, PNG, WebP hoặc AVIF dưới 20 MB.");
  }
  const image = await loadBlobAsImage(file);
  const w = image.naturalWidth, h = image.naturalHeight;
  if (!w || !h || w * h > 60_000_000) throw new Error("Ảnh quá lớn hoặc không đọc được.");
  const ratio = Math.min(1, 1600 / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không thể chuẩn bị ảnh riêng.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const imageBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Không thể lưu ảnh riêng.")), "image/webp", 0.9));
    const thumbnailBlob = await createThumbnailBlob(canvas, 360);
    const ext = imageBlob.type === "image/webp" ? "webp" : "png";
    const name = (file.name.replace(/\.[^.]+$/, "").trim() || "Ảnh riêng").slice(0, 72);
    return { id: STACK_IMPORT_PREFIX + crypto.randomUUID(), createdAt: file.lastModified || Date.now(),
      filename: `${name}.${ext}`, frameName: name, frameId: null,
      width: canvas.width, height: canvas.height, imageBlob, thumbnailBlob };
  } finally { releaseCanvasMemory(canvas); }
}
