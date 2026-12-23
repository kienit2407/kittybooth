import {
  DeleteObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getR2Config } from "@/lib/env";
import { getR2Client } from "./client";

export interface PresignedUploadInput {
  key: string;
  contentType: string;
  contentLength?: number;
  contentDisposition?: string;
  expiresInSeconds?: number;
}

export interface PresignedUploadResult {
  key: string;
  uploadUrl: string;
  publicUrl: string;
  expiresInSeconds: number;
}

export function normalizeR2Key(key: string): string {
  return key.replace(/^\/+/, "");
}

export function getR2PublicUrl(key: string): string {
  const { publicUrl } = getR2Config();
  return `${publicUrl}/${normalizeR2Key(key)}`;
}

export function isAllowedR2AssetUrl(rawUrl: string): boolean {
  try {
    const target = new URL(rawUrl);
    const allowed = new URL(getR2Config().publicUrl);
    if (target.protocol !== "https:" && target.protocol !== allowed.protocol) {
      return false;
    }
    return target.origin === allowed.origin;
  } catch {
    return false;
  }
}

export async function createR2PresignedUploadUrl(
  input: PresignedUploadInput,
): Promise<PresignedUploadResult> {
  const { bucketName } = getR2Config();
  const normalizedKey = normalizeR2Key(input.key);
  const expiresInSeconds = input.expiresInSeconds ?? 300;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: normalizedKey,
    ContentType: input.contentType,
    ...(input.contentLength !== undefined
      ? { ContentLength: input.contentLength }
      : {}),
    ...(input.contentDisposition
      ? { ContentDisposition: input.contentDisposition }
      : {}),
  });

  const uploadUrl = await getSignedUrl(getR2Client(), command, {
    expiresIn: expiresInSeconds,
  });

  return {
    key: normalizedKey,
    uploadUrl,
    publicUrl: getR2PublicUrl(normalizedKey),
    expiresInSeconds,
  };
}

export async function uploadBufferToR2(input: {
  key: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
}): Promise<{ key: string; publicUrl: string }> {
  const { bucketName } = getR2Config();
  const normalizedKey = normalizeR2Key(input.key);
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: normalizedKey,
      Body: input.body,
      ContentType: input.contentType,
      CacheControl: input.cacheControl ?? "public, max-age=31536000, immutable",
    }),
  );
  return {
    key: normalizedKey,
    publicUrl: getR2PublicUrl(normalizedKey),
  };
}

export async function deleteR2Object(key: string): Promise<void> {
  const { bucketName } = getR2Config();
  const normalizedKey = normalizeR2Key(key);
  if (!normalizedKey) return;
  await getR2Client().send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: normalizedKey,
    }),
  );
}

export async function checkR2Health(): Promise<
  { ok: true; latencyMs: number; bucket: string } | { ok: false; message: string }
> {
  const startedAt = Date.now();
  try {
    const { bucketName } = getR2Config();
    await getR2Client().send(new HeadBucketCommand({ Bucket: bucketName }));
    return { ok: true, latencyMs: Date.now() - startedAt, bucket: bucketName };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể kết nối Cloudflare R2.";
    return { ok: false, message };
  }
}
