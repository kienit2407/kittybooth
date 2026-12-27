import sharp from "sharp";
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_SIDE = 1800;
export class CommunityError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function boundedImageBody(request: Request): Promise<Buffer> {
  if (request.headers.get("content-type") !== "image/webp" || !request.body) throw new CommunityError(415, "Chỉ nhận ảnh WebP đã hoàn thiện.");
  const sizeHeader = Number(request.headers.get("content-length") ?? 0);
  if (sizeHeader > MAX_UPLOAD_BYTES) throw new CommunityError(413, "Ảnh vượt quá giới hạn 2 MB.");
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  try { while (true) { const {done,value} = await reader.read(); if (done) break; size += value.byteLength; if (size > MAX_UPLOAD_BYTES) { await reader.cancel(); throw new CommunityError(413,"Ảnh vượt quá giới hạn 2 MB."); } chunks.push(value); } }
  finally { reader.releaseLock(); }
  return Buffer.concat(chunks, size);
}
export async function normalizeCommunityImage(input: Buffer) {
  try {
    const image = sharp(input, { limitInputPixels: MAX_IMAGE_SIDE ** 2, failOn: "warning" });
    const meta = await image.metadata();
    if (meta.format !== "webp" || (meta.pages ?? 1) !== 1 || !meta.width || !meta.height || meta.width > MAX_IMAGE_SIDE || meta.height > MAX_IMAGE_SIDE || Math.min(meta.width, meta.height) < 48) throw new Error("invalid metadata");
    // Re-encode pixels; sharp omits EXIF/ICC/XMP unless explicitly retained.
    const {data,info} = await image.rotate().webp({ quality: 83 }).toBuffer({ resolveWithObject:true });
    const thumb = await sharp(data).resize({ width:480,height:720,fit:"inside",withoutEnlargement:true }).webp({quality:76}).toBuffer();
    if (data.length > MAX_UPLOAD_BYTES) throw new Error("encoded image too large");
    return { data, thumb, width:info.width, height:info.height };
  } catch { throw new CommunityError(422, "Ảnh không hợp lệ. Hãy xuất lại ảnh đã hoàn thiện rồi thử lại."); }
}
