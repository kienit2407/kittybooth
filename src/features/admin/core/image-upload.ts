export interface LoadedImageMeta {
  width: number;
  height: number;
  thumbnailBlob: Blob;
  thumbnailContentType: "image/webp" | "image/png";
}

function loadBitmapFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không thể đọc kích thước ảnh PNG đã chọn."));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: "image/webp" | "image/png",
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

export async function inspectPngAndCreateThumb(
  file: File,
  maxThumbWidth = 480,
): Promise<LoadedImageMeta> {
  const img = await loadBitmapFromFile(file);
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  if (width < 64 || height < 64) {
    throw new Error("Ảnh khung PNG quá nhỏ (tối thiểu 64×64px).");
  }

  const scale = width > maxThumbWidth ? maxThumbWidth / width : 1;
  const thumbW = Math.max(1, Math.round(width * scale));
  const thumbH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = thumbW;
  canvas.height = thumbH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ tạo ảnh thu nhỏ Canvas.");
  }

  ctx.clearRect(0, 0, thumbW, thumbH);
  ctx.drawImage(img, 0, 0, thumbW, thumbH);

  const webpBlob = await canvasToBlob(canvas, "image/webp", 0.86);
  if (webpBlob && webpBlob.type === "image/webp") {
    return {
      width,
      height,
      thumbnailBlob: webpBlob,
      thumbnailContentType: "image/webp",
    };
  }

  const pngBlob = await canvasToBlob(canvas, "image/png", 1);
  if (!pngBlob) {
    throw new Error("Không thể xuất ảnh thu nhỏ từ khung PNG.");
  }

  return {
    width,
    height,
    thumbnailBlob: pngBlob,
    thumbnailContentType: "image/png",
  };
}
