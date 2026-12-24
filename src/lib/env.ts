import { z } from "zod";

const nonEmpty = z.string().trim().min(1);

const r2EnvSchema = z.object({
  R2_ACCOUNT_ID: nonEmpty,
  R2_ACCESS_KEY_ID: nonEmpty,
  R2_SECRET_ACCESS_KEY: nonEmpty,
  R2_BUCKET_NAME: nonEmpty,
  R2_PUBLIC_URL: z.string().trim().url(),
});

const adminAuthEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().trim().url(),
  GOOGLE_CLIENT_ID: nonEmpty,
  GOOGLE_CLIENT_SECRET: nonEmpty,
  ADMIN_ALLOWED_EMAILS: nonEmpty,
  ADMIN_SESSION_SECRET: z.string().trim().min(32),
});

export function getAppUrl(): string {
  const parsed = z
    .string()
    .trim()
    .url()
    .safeParse(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");

  if (!parsed.success) {
    return "http://localhost:3000";
  }

  return parsed.data.replace(/\/+$/, "");
}

export function getDatabaseUrl(): string {
  const parsed = nonEmpty.safeParse(process.env.DATABASE_URL);
  if (!parsed.success) {
    throw new Error("Thiếu cấu hình biến môi trường DATABASE_URL.");
  }
  return parsed.data;
}

export function getR2Config() {
  const parsed = r2EnvSchema.safeParse({
    R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
    R2_BUCKET_NAME: process.env.R2_BUCKET_NAME,
    R2_PUBLIC_URL: process.env.R2_PUBLIC_URL,
  });

  if (!parsed.success) {
    throw new Error("Thiếu hoặc sai định dạng cấu hình Cloudflare R2.");
  }

  return {
    accountId: parsed.data.R2_ACCOUNT_ID,
    accessKeyId: parsed.data.R2_ACCESS_KEY_ID,
    secretAccessKey: parsed.data.R2_SECRET_ACCESS_KEY,
    bucketName: parsed.data.R2_BUCKET_NAME,
    publicUrl: parsed.data.R2_PUBLIC_URL.replace(/\/+$/, ""),
  };
}

/** QR images must not share the publicly readable catalog bucket. */
export function getQrR2Config() {
  const catalog = getR2Config();
  const parsed = z.object({
    R2_QR_BUCKET_NAME: nonEmpty,
    R2_QR_ACCESS_KEY_ID: nonEmpty,
    R2_QR_SECRET_ACCESS_KEY: nonEmpty,
  }).parse({
    R2_QR_BUCKET_NAME: process.env.R2_QR_BUCKET_NAME,
    R2_QR_ACCESS_KEY_ID: process.env.R2_QR_ACCESS_KEY_ID,
    R2_QR_SECRET_ACCESS_KEY: process.env.R2_QR_SECRET_ACCESS_KEY,
  });
  if (parsed.R2_QR_BUCKET_NAME === catalog.bucketName) {
    throw new Error("Ảnh QR phải dùng bucket R2 riêng tư.");
  }
  return {
    accountId: catalog.accountId,
    bucketName: parsed.R2_QR_BUCKET_NAME,
    accessKeyId: parsed.R2_QR_ACCESS_KEY_ID,
    secretAccessKey: parsed.R2_QR_SECRET_ACCESS_KEY,
  };
}

export function getAdminAllowedEmails(): Set<string> {
  const raw = process.env.ADMIN_ALLOWED_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function getAdminSessionSecret(): string {
  const parsed = z.string().trim().min(32).safeParse(process.env.ADMIN_SESSION_SECRET);
  if (!parsed.success) {
    throw new Error("ADMIN_SESSION_SECRET phải có tối thiểu 32 ký tự.");
  }
  return parsed.data;
}

export function getAdminOAuthConfig() {
  const parsed = adminAuthEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    ADMIN_ALLOWED_EMAILS: process.env.ADMIN_ALLOWED_EMAILS,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  });

  if (!parsed.success) {
    throw new Error("Thiếu hoặc sai định dạng cấu hình Google OAuth cho Admin.");
  }

  return {
    appUrl: parsed.data.NEXT_PUBLIC_APP_URL.replace(/\/+$/, ""),
    googleClientId: parsed.data.GOOGLE_CLIENT_ID,
    googleClientSecret: parsed.data.GOOGLE_CLIENT_SECRET,
    sessionSecret: parsed.data.ADMIN_SESSION_SECRET,
    allowedEmails: getAdminAllowedEmails(),
  };
}
