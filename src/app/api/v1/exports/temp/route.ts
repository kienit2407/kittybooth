import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse, type NextRequest } from "next/server";
import { formatKittyBoothFilename } from "@/features/studio/core/studio-types";
import { getR2Config } from "@/lib/env";
import {
  checkTempExportRateLimit,
  extractClientIp,
  readFileWithByteLimit,
  TEMP_EXPORT_EXPIRES_HOURS,
  TEMP_EXPORT_MAX_BYTES,
  TEMP_EXPORT_MULTIPART_OVERHEAD_BYTES,
  validateTempPngBuffer,
  validateTempPngMetadata,
} from "@/lib/exports/temp-export-guard";
import { getR2Client } from "@/lib/r2/client";
import { getR2PublicUrl } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rate = checkTempExportRateLimit(clientIp);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Bạn tạo mã QR hơi nhanh. Vui lòng đợi một chút rồi thử lại.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
        },
      },
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > TEMP_EXPORT_MAX_BYTES + TEMP_EXPORT_MULTIPART_OVERHEAD_BYTES
    ) {
      return NextResponse.json(
        { error: "Ảnh vượt quá giới hạn 12MB cho mã QR tạm thời." },
        { status: 413 },
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Yêu cầu tải lên không đúng định dạng multipart/form-data." },
      { status: 400 },
    );
  }

  const rawFile = formData.get("file");
  if (!(rawFile instanceof File)) {
    return NextResponse.json(
      { error: "Thiếu tệp ảnh PNG cần tạo mã QR." },
      { status: 400 },
    );
  }

  const metaCheck = validateTempPngMetadata({
    mimeType: rawFile.type,
    size: rawFile.size,
  });
  if (!metaCheck.ok) {
    return NextResponse.json({ error: metaCheck.error }, { status: metaCheck.status });
  }

  const readRes = await readFileWithByteLimit(rawFile, TEMP_EXPORT_MAX_BYTES);
  if (!readRes.ok) {
    return NextResponse.json(
      { error: "Ảnh vượt quá giới hạn 12MB cho mã QR tạm thời." },
      { status: 413 },
    );
  }

  const validated = validateTempPngBuffer({
    mimeType: rawFile.type,
    bytes: readRes.bytes,
  });

  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: validated.status });
  }

  const key = `temp/${randomUUID()}.png`;
  const downloadFilename = formatKittyBoothFilename("png");

  try {
    const { bucketName } = getR2Config();
    await getR2Client().send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: validated.bytes,
        ContentType: "image/png",
        CacheControl: "public, max-age=86400",
        ContentDisposition: `inline; filename="${downloadFilename}"`,
      }),
    );

    return NextResponse.json(
      {
        url: getR2PublicUrl(key),
        expiresInHours: TEMP_EXPORT_EXPIRES_HOURS,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    console.error(
      "[POST /api/v1/exports/temp] R2 upload failed:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Không thể lưu ảnh tạm thời để tạo mã QR. Vui lòng thử lại." },
      { status: 502 },
    );
  }
}
