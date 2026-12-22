import QRCode from "qrcode";
import { z } from "zod";

const tempExportResponseSchema = z.object({
  url: z.string().url(),
  expiresInHours: z.number().int().positive(),
});

export interface TempQrUploadResult {
  readonly url: string;
  readonly expiresInHours: number;
  readonly qrSvgDataUrl: string;
}

/**
 * Generates a crisp KittyBooth-styled SVG QR code data URL from any target URL
 * using standard ISO/IEC 18004 error-correction Level M.
 */
export function buildKittyQrSvgDataUrl(targetUrl: string): string {
  const qr = QRCode.create(targetUrl, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const margin = 3;
  const total = size + margin * 2;

  const rects: string[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (data[row * size + col]) {
        rects.push(
          `<rect x="${col + margin}" y="${row + margin}" width="1.02" height="1.02" rx="0.22" fill="#352824"/>`,
        );
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="geometricPrecision"><rect width="${total}" height="${total}" rx="2" fill="#FFFEFA"/>${rects.join("")}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Uploads an exported PNG blob to POST /api/v1/exports/temp (24h R2 temp storage)
 * and returns both the public URL and a ready-to-render KittyBooth SVG QR code.
 */
export async function uploadTempExportForQr(
  pngBlob: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TempQrUploadResult> {
  const formData = new FormData();
  formData.append("file", new File([pngBlob], filename, { type: "image/png" }));

  const res = await fetch("/api/v1/exports/temp", {
    method: "POST",
    body: formData,
    signal,
  });

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const serverMessage =
      json && typeof json === "object" && "error" in json && typeof json.error === "string"
        ? json.error
        : "Không thể tạo mã QR lúc này. Vui lòng thử lại.";
    throw new Error(serverMessage);
  }

  const parsed = tempExportResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Phản hồi tạo mã QR không hợp lệ.");
  }

  return {
    url: parsed.data.url,
    expiresInHours: parsed.data.expiresInHours,
    qrSvgDataUrl: buildKittyQrSvgDataUrl(parsed.data.url),
  };
}
