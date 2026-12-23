import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { formatKittyBoothFilename } from "@/features/studio/core/studio-types";
import { isPngMagicBytes } from "@/features/studio/core/export-engine";
import { getR2Config } from "@/lib/env";
import { getR2Client } from "@/lib/r2/client";
import { getR2PublicUrl } from "@/lib/r2/helpers";
import { TEMP_EXPORT_EXPIRES_HOURS, TEMP_EXPORT_MAX_BYTES } from "./temp-export-guard";

export const DIRECT_UPLOAD_SECONDS = 600;
const PNG_TYPE = "image/png";
const CACHE_CONTROL = "public, max-age=86400";
const ticketSchema = z.object({
  id: z.string().uuid(),
  size: z.number().int().min(8).max(TEMP_EXPORT_MAX_BYTES),
  expires: z.number().int().positive(),
});
type Ticket = z.infer<typeof ticketSchema>;

export const directRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("prepare"), size: z.number().int().min(8).max(TEMP_EXPORT_MAX_BYTES), type: z.literal(PNG_TYPE) }),
  z.object({ action: z.literal("complete"), ticket: z.string().min(1).max(1024) }),
]);

function mac(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret).update("kittybooth-temp-qr-v1:").update(payload).digest();
}

export function signDirectTicket(data: Ticket, secret: string): string {
  const payload = Buffer.from(JSON.stringify(ticketSchema.parse(data))).toString("base64url");
  return payload + "." + mac(payload, secret).toString("base64url");
}

export function verifyDirectTicket(ticket: string, secret: string, now = Date.now()): Ticket | null {
  try {
    const [payload, signature, extra] = ticket.split(".");
    if (!payload || !signature || extra !== undefined) return null;
    const actual = Buffer.from(signature, "base64url");
    const expected = mac(payload, secret);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const data = ticketSchema.parse(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")));
    return data.expires > now ? data : null;
  } catch {
    return null;
  }
}

export function directTempKey(id: string): string {
  return "temp/" + id + ".png";
}

export function directUploadHeaders(filename: string): Record<string, string> {
  return {
    "Content-Type": PNG_TYPE,
    "Cache-Control": CACHE_CONTROL,
    "Content-Disposition": 'inline; filename="' + filename + '"',
    "If-None-Match": "*",
  };
}

export async function prepareDirectTempExport(size: number) {
  const config = getR2Config();
  const id = randomUUID();
  const key = directTempKey(id);
  const filename = formatKittyBoothFilename("png");
  const headers = directUploadHeaders(filename);
  // Auto-added CRC32 for an unknown body would bind the URL to an empty upload.
  const signer = new S3Client({
    region: "auto",
    endpoint: "https://" + config.accountId + ".r2.cloudflarestorage.com",
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  try {
    const uploadUrl = await getSignedUrl(signer, new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      ContentLength: size,
      ContentType: PNG_TYPE,
      CacheControl: CACHE_CONTROL,
      ContentDisposition: headers["Content-Disposition"],
      IfNoneMatch: "*",
    }), {
      expiresIn: DIRECT_UPLOAD_SECONDS,
      signableHeaders: new Set(["content-type", "content-length", "cache-control", "content-disposition", "if-none-match"]),
    });
    const ticket = signDirectTicket({ id, size, expires: Date.now() + (DIRECT_UPLOAD_SECONDS + 60) * 1000 }, config.secretAccessKey);
    return { uploadUrl, ticket, headers };
  } finally {
    signer.destroy();
  }
}

/** Validate the uploaded object, without downloading a second copy of the HD PNG. */
export function isVerifiedDirectPng(input: { contentType?: string; contentRange?: string; bytes: Uint8Array }, expectedSize: number): boolean {
  return input.contentType === PNG_TYPE &&
    input.contentRange === "bytes 0-7/" + expectedSize &&
    input.bytes.length === 8 &&
    isPngMagicBytes(input.bytes);
}

export async function completeDirectTempExport(ticket: string) {
  const config = getR2Config();
  const data = verifyDirectTicket(ticket, config.secretAccessKey);
  if (!data) return { ok: false as const, status: 400, error: "Liên kết tải lên đã hết hạn. Vui lòng thử lại." };
  const key = directTempKey(data.id);
  const res = await getR2Client().send(new GetObjectCommand({
    Bucket: config.bucketName, Key: key, Range: "bytes=0-7",
  }), { abortSignal: AbortSignal.timeout(15000) });
  const bytes = await res.Body?.transformToByteArray();
  if (!bytes || !isVerifiedDirectPng({ contentType: res.ContentType, contentRange: res.ContentRange, bytes }, data.size)) {
    return { ok: false as const, status: 400, error: "Ảnh tải lên chưa đầy đủ hoặc không phải PNG hợp lệ." };
  }
  // Conditional PUT prevents another upload from replacing the verified image.
  return { ok: true as const, url: getR2PublicUrl(key), expiresInHours: TEMP_EXPORT_EXPIRES_HOURS };
}
