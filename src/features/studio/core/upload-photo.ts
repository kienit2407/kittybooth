import type { StudioShot } from "./studio-types";

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/avif",
]);

export function validateUploadPhotoFile(file: File): string | null {
  if (!file.type.startsWith("image/") && !ALLOWED_IMAGE_MIMES.has(file.type)) {
    return "Vui lòng chọn tệp hình ảnh (JPG, PNG hoặc WebP).";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "Ảnh tải lên vượt quá giới hạn 20MB. Hãy chọn ảnh nhẹ hơn nhé.";
  }
  return null;
}

function readImageDimensions(objectUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 1080,
        height: img.naturalHeight || 1080,
      });
    };
    img.onerror = () => {
      reject(new Error("Không thể đọc tệp ảnh này. Hãy thử định dạng JPG hoặc PNG."));
    };
    img.src = objectUrl;
  });
}

export async function createUploadedShot(
  file: File,
  slotIndex: number,
): Promise<StudioShot> {
  const validationError = validateUploadPhotoFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const { width, height } = await readImageDimensions(objectUrl);
    return {
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      slotIndex,
      source: "upload",
      blob: file,
      objectUrl,
      width,
      height,
      mirrored: false,
      createdAt: Date.now(),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
