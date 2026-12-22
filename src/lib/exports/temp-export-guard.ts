import { isPngMagicBytes } from "@/features/studio/core/export-engine";

export const TEMP_EXPORT_MAX_BYTES = 12 * 1024 * 1024; // 12MB
export const TEMP_EXPORT_MULTIPART_OVERHEAD_BYTES = 64 * 1024; // 64KB
export const TEMP_EXPORT_EXPIRES_HOURS = 24;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 15;
const MAX_TRACKED_IPS = 1000;

interface RateBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

/**
 * Prefers edge-authoritative client IP headers (Vercel / Cloudflare / reverse proxy)
 * and falls back to the rightmost X-Forwarded-For hop to resist client spoofing.
 */
export function extractClientIp(headers: Headers): string {
  const vercelIp = headers.get("x-vercel-forwarded-for")?.split(",").at(-1)?.trim();
  if (vercelIp) return vercelIp;

  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const rightmost = hops.at(-1);
    if (rightmost) return rightmost;
  }

  return "local-unknown";
}

export function checkTempExportRateLimit(
  ip: string,
  nowMs = Date.now(),
  options?: { maxRequests?: number; windowMs?: number; maxTrackedIps?: number },
): RateLimitResult {
  const maxRequests = options?.maxRequests ?? RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options?.windowMs ?? RATE_LIMIT_WINDOW_MS;
  const maxTracked = options?.maxTrackedIps ?? MAX_TRACKED_IPS;

  const current = ipBuckets.get(ip);
  if (current && current.resetAt > nowMs) {
    if (current.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - nowMs) / 1000)),
      };
    }
    current.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - current.count),
      retryAfterSeconds: 0,
    };
  }

  if (current) {
    ipBuckets.delete(ip);
  }

  // Strictly bound map memory & prevent O(N) sweeps on every request
  if (ipBuckets.size >= maxTracked) {
    for (const [key, bucket] of ipBuckets.entries()) {
      if (bucket.resetAt <= nowMs) {
        ipBuckets.delete(key);
      }
      if (ipBuckets.size < maxTracked) break;
    }
    while (ipBuckets.size >= maxTracked) {
      const oldestKey = ipBuckets.keys().next().value;
      if (oldestKey === undefined) break;
      ipBuckets.delete(oldestKey);
    }
  }

  ipBuckets.set(ip, { count: 1, resetAt: nowMs + windowMs });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - 1),
    retryAfterSeconds: 0,
  };
}

export function resetTempExportRateLimitForTests(): void {
  ipBuckets.clear();
}

export function getTrackedRateLimitSizeForTests(): number {
  return ipBuckets.size;
}

export type TempPngValidationResult =
  | { readonly ok: true; readonly bytes: Uint8Array }
  | { readonly ok: false; readonly status: 400 | 413 | 415; readonly error: string };

export function validateTempPngMetadata(params: {
  mimeType: string;
  size: number;
}): { readonly ok: true } | { readonly ok: false; readonly status: 400 | 413 | 415; readonly error: string } {
  if (params.mimeType !== "image/png") {
    return {
      ok: false,
      status: 415,
      error: "Chỉ hỗ trợ ảnh định dạng PNG (image/png) để tạo mã QR.",
    };
  }

  if (params.size <= 0) {
    return {
      ok: false,
      status: 400,
      error: "Tệp ảnh trống. Vui lòng xuất lại ảnh rồi tạo mã QR.",
    };
  }

  if (params.size > TEMP_EXPORT_MAX_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "Ảnh vượt quá giới hạn 12MB cho mã QR tạm thời.",
    };
  }

  return { ok: true };
}

export function validateTempPngBuffer(params: {
  mimeType: string;
  bytes: Uint8Array;
}): TempPngValidationResult {
  const meta = validateTempPngMetadata({
    mimeType: params.mimeType,
    size: params.bytes.byteLength,
  });
  if (!meta.ok) return meta;

  if (!isPngMagicBytes(params.bytes)) {
    return {
      ok: false,
      status: 400,
      error: "Dữ liệu tệp không phải ảnh PNG hợp lệ.",
    };
  }

  return { ok: true, bytes: params.bytes };
}

/**
 * Streams a Blob/File into a Uint8Array while enforcing a hard byte ceiling
 * to protect server memory against spoofed sizes or oversized chunked bodies.
 */
export async function readFileWithByteLimit(
  file: Blob,
  maxBytes = TEMP_EXPORT_MAX_BYTES,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | { readonly ok: false }> {
  const reader = file.stream().getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, bytes: merged };
}
