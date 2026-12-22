import { z } from "zod";
import { getAdminAllowedEmails, getAdminSessionSecret } from "@/lib/env";

export const ADMIN_SESSION_COOKIE = "kb_admin_session";
export const ADMIN_OAUTH_STATE_COOKIE = "kb_admin_oauth_state";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const adminSessionSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  picture: z.string().url().optional(),
  exp: z.number().int().positive(),
});

export type AdminSession = z.infer<typeof adminSessionSchema>;

const oauthStatePayloadSchema = z.object({
  nonce: z.string().min(16),
  returnUrl: z.string(),
  exp: z.number().int().positive(),
});

export type OAuthStatePayload = z.infer<typeof oauthStatePayloadSchema>;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLength));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signPayload(payload: unknown): Promise<string> {
  const secret = getAdminSessionSecret();
  const payloadBytes = textEncoder.encode(JSON.stringify(payload));
  const payloadPart = bytesToBase64Url(payloadBytes);
  const key = await importHmacKey(secret);
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(payloadPart),
  );
  const sigPart = bytesToBase64Url(new Uint8Array(signatureBuffer));
  return `${payloadPart}.${sigPart}`;
}

async function verifySignedPayload(token: string): Promise<unknown | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadPart, sigPart] = parts;
  if (!payloadPart || !sigPart) return null;

  const sigBytes = base64UrlToBytes(sigPart);
  const payloadBytes = base64UrlToBytes(payloadPart);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey(getAdminSessionSecret());
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      textEncoder.encode(payloadPart),
    );
    if (!valid) return null;

    const jsonText = textDecoder.decode(payloadBytes);
    return JSON.parse(jsonText) as unknown;
  } catch {
    return null;
  }
}

export function isAllowedAdminEmail(email: string): boolean {
  return getAdminAllowedEmails().has(email.trim().toLowerCase());
}

export function sanitizeAdminReturnUrl(raw: string | null | undefined): string {
  if (!raw) return "/admin";
  if (!raw.startsWith("/admin") || raw.startsWith("//")) {
    return "/admin";
  }
  return raw;
}

export async function createAdminSessionToken(input: {
  email: string;
  name: string;
  picture?: string;
}): Promise<string> {
  const session: AdminSession = {
    email: input.email.trim().toLowerCase(),
    name: input.name.trim() || input.email,
    picture: input.picture,
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS,
  };
  return signPayload(session);
}

export async function verifyAdminSessionToken(
  token: string | undefined,
): Promise<AdminSession | null> {
  if (!token) return null;
  const raw = await verifySignedPayload(token);
  const parsed = adminSessionSchema.safeParse(raw);
  if (!parsed.success) return null;

  const now = Math.floor(Date.now() / 1000);
  if (parsed.data.exp <= now) return null;
  if (!isAllowedAdminEmail(parsed.data.email)) return null;

  return parsed.data;
}

export async function createOAuthStateToken(returnUrl: string): Promise<{
  nonce: string;
  cookieToken: string;
}> {
  const randomBytes = new Uint8Array(24);
  crypto.getRandomValues(randomBytes);
  const nonce = bytesToBase64Url(randomBytes);

  const payload: OAuthStatePayload = {
    nonce,
    returnUrl: sanitizeAdminReturnUrl(returnUrl),
    exp: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes
  };

  return {
    nonce,
    cookieToken: await signPayload(payload),
  };
}

export async function verifyOAuthStateToken(
  cookieToken: string | undefined,
  expectedNonce: string | null,
): Promise<OAuthStatePayload | null> {
  if (!cookieToken || !expectedNonce) return null;
  const raw = await verifySignedPayload(cookieToken);
  const parsed = oauthStatePayloadSchema.safeParse(raw);
  if (!parsed.success) return null;

  const now = Math.floor(Date.now() / 1000);
  if (parsed.data.exp <= now) return null;
  if (parsed.data.nonce !== expectedNonce) return null;

  return parsed.data;
}

export function getAdminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
