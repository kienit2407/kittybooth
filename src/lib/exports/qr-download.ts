import { createHmac, timingSafeEqual } from "node:crypto";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { getAppUrl, getQrR2Config } from "@/lib/env";
import { getQrR2Client } from "@/lib/r2/client";
import { TEMP_EXPORT_EXPIRES_HOURS } from "./temp-export-guard";

export const QR_CACHE_CONTROL = "private, no-store";

function mac(payload: string, secret: string) {
  return createHmac("sha256", secret).update("kittybooth-qr-download-v1:" + payload).digest();
}

export function signQrDownload(id: string, uploadedAt: Date, secret: string): string {
  const expires = Math.floor(uploadedAt.getTime() / 1000) + TEMP_EXPORT_EXPIRES_HOURS * 3600;
  const payload = id + "." + expires;
  return payload + "." + mac(payload, secret).toString("base64url");
}

export function verifyQrDownload(token: string, secret: string, now = Date.now()) {
  const [id, expiresRaw, sig, extra] = token.split(".");
  if (!id || !expiresRaw || !sig || extra !== undefined || !z.string().uuid().safeParse(id).success ||
      !/^\d{10,12}$/.test(expiresRaw) || !/^[A-Za-z0-9_-]{43}$/.test(sig)) return null;
  const actual = Buffer.from(sig, "base64url");
  const expected = mac(id + "." + expiresRaw, secret);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  const expires = Number(expiresRaw);
  // Round down to avoid minting any GET URL that survives the original deadline.
  const remaining = expires - Math.ceil(now / 1000);
  return { id, expires, expiresIn: Math.min(60, Math.max(0, remaining)) };
}

export function qrDownloadUrl(id: string, uploadedAt: Date, developmentOrigin?: string) {
  const token = signQrDownload(id, uploadedAt, getQrR2Config().secretAccessKey);
  const base = process.env.NODE_ENV === "development" && developmentOrigin ? developmentOrigin : getAppUrl();
  return base + "/api/v1/exports/temp/download/" + token;
}

export async function resolveQrDownload(token: string) {
  const config = getQrR2Config();
  const now = Date.now();
  const grant = verifyQrDownload(token, config.secretAccessKey, now);
  if (!grant) return { ok: false as const, status: 404 };
  if (!grant.expiresIn) return { ok: false as const, status: 410 };
  const url = await getSignedUrl(getQrR2Client(), new GetObjectCommand({
    Bucket: config.bucketName,
    Key: "temp/" + grant.id + ".png",
  }), { expiresIn: grant.expiresIn, signingDate: new Date(now) });
  return { ok: true as const, url };
}
