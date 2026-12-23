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

export type QrUploadProgress = { stage: "preparing" | "uploading" | "verifying"; percent: number };

const signedUploadSchema = z.object({
  uploadUrl: z.string().url().refine((url) => new URL(url).protocol === "https:" || new URL(url).hostname === "localhost"),
  ticket: z.string().min(1),
  headers: z.record(z.string()),
});

async function requestDirect(body: object, signal: AbortSignal): Promise<unknown> {
  const res = await fetch("/api/v1/exports/temp/direct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = json && typeof json === "object" && "error" in json && typeof json.error === "string"
      ? json.error : "Không thể tạo mã QR lúc này. Vui lòng thử lại.";
    throw new Error(message);
  }
  return json;
}

/** XMLHttpRequest supports actual upload progress, unlike fetch on mobile Safari. */
function putPngDirect(url: string, headers: Record<string, string>, blob: Blob, signal: AbortSignal, onProgress: (percent: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException("Đã hủy tải ảnh.", "AbortError")); return; }
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const cleanup = () => signal.removeEventListener("abort", abort);
    xhr.open("PUT", url);
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
    // 30 seconds without any byte progress, not a fixed deadline for a slow but active upload.
    let idleTimer: ReturnType<typeof setTimeout>;
    const resetIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        cleanup();
        reject(new Error("Mạng không phản hồi khi tải ảnh. Vui lòng thử lại."));
        xhr.abort();
      }, 30000);
    };
    const settle = () => { clearTimeout(idleTimer); cleanup(); };
    xhr.upload.onprogress = (event) => {
      resetIdle();
      if (event.lengthComputable && event.total > 0) onProgress(Math.min(99, Math.floor(event.loaded / event.total * 100)));
    };
    xhr.upload.onload = resetIdle;
    xhr.onload = () => {
      settle();
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error("Không thể tải ảnh lên bộ lưu trữ (" + xhr.status + "). Vui lòng thử lại."));
    };
    xhr.onerror = () => { settle(); reject(new Error("Không thể kết nối bộ lưu trữ ảnh. Kiểm tra mạng rồi thử lại.")); };
    xhr.onabort = () => { settle(); reject(new DOMException("Đã hủy tải ảnh.", "AbortError")); };
    xhr.ontimeout = () => { settle(); reject(new Error("Tải ảnh quá lâu. Vui lòng thử lại.")); };
    xhr.timeout = 540000;
    signal.addEventListener("abort", abort, { once: true });
    resetIdle();
    xhr.send(blob);
  });
}

/** Small JSON requests go to the API; original PNG bytes go straight to R2. */
export async function uploadTempExportForQr(
  pngBlob: Blob,
  _filename: string,
  signal?: AbortSignal,
  onProgress: (progress: QrUploadProgress) => void = () => {},
): Promise<TempQrUploadResult> {
  if (pngBlob.size < 8 || pngBlob.size > 12 * 1024 * 1024) throw new Error("Chỉ hỗ trợ ảnh PNG tối đa 12MB.");
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const withDeadline = async (body: object) => {
    timer = setTimeout(() => controller.abort(), 20000);
    try { return await requestDirect(body, controller.signal); }
    finally { clearTimeout(timer); }
  };
  try {
    onProgress({ stage: "preparing", percent: 0 });
    const prep = signedUploadSchema.parse(await withDeadline({ action: "prepare", size: pngBlob.size, type: "image/png" }));
    onProgress({ stage: "uploading", percent: 0 });
    await putPngDirect(prep.uploadUrl, prep.headers, pngBlob, controller.signal, (percent) => onProgress({ stage: "uploading", percent }));
    onProgress({ stage: "verifying", percent: 100 });
    const parsed = tempExportResponseSchema.parse(await withDeadline({ action: "complete", ticket: prep.ticket }));
    return { ...parsed, qrSvgDataUrl: buildKittyQrSvgDataUrl(parsed.url) };
  } catch (err) {
    if (controller.signal.aborted && !signal?.aborted) throw new Error("Máy chủ phản hồi quá lâu. Vui lòng thử lại.");
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}
