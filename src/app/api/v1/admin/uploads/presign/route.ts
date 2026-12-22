import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { presignUploadSchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { createR2PresignedUploadUrl } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

const PREFIX_ALLOWED_TYPES: Record<
  "frames/raw/" | "frames/thumbs/" | "stickers/",
  ReadonlyArray<"image/png" | "image/webp" | "image/svg+xml">
> = {
  "frames/raw/": ["image/png"],
  "frames/thumbs/": ["image/webp", "image/png"],
  "stickers/": ["image/svg+xml", "image/png", "image/webp"],
};

const CONTENT_TYPE_EXT: Record<
  "image/png" | "image/webp" | "image/svg+xml",
  string
> = {
  "image/png": "png",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

function sanitizeStem(filename: string): string {
  const withoutDirs = filename.split(/[\\/]/).pop() ?? "asset";
  const stem = withoutDirs.replace(/\.[^.]+$/, "");
  const clean = stem
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return clean || "asset";
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = presignUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Yêu cầu tải tệp không hợp lệ.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const { prefix, subpath, filename, contentType, fileSizeBytes } = parsed.data;
  const allowedForPrefix = PREFIX_ALLOWED_TYPES[prefix];

  if (!allowedForPrefix.includes(contentType)) {
    return NextResponse.json(
      {
        error: "UNSUPPORTED_CONTENT_TYPE",
        message: `Thư mục ${prefix} chỉ chấp nhận định dạng: ${allowedForPrefix.join(", ")}.`,
      },
      { status: 400 },
    );
  }

  const safeStem = sanitizeStem(filename);
  const ext = CONTENT_TYPE_EXT[contentType];
  const uniqueSuffix = crypto.randomBytes(4).toString("hex");
  const subFolder = prefix === "stickers/" && subpath ? `${subpath}/` : "";
  const key = `${prefix}${subFolder}${safeStem}-${uniqueSuffix}.${ext}`;

  try {
    const result = await createR2PresignedUploadUrl({
      key,
      contentType,
      contentLength: fileSizeBytes,
      expiresInSeconds: 300,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[POST /api/v1/admin/uploads/presign]", err);
    return NextResponse.json(
      {
        error: "R2_PRESIGN_ERROR",
        message: "Không thể tạo đường dẫn tải lên Cloudflare R2.",
      },
      { status: 500 },
    );
  }
}
