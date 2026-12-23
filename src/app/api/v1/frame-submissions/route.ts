import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { frameSubmissions } from "@/lib/db/schema";
import {
  checkTempExportRateLimit,
  extractClientIp,
  readFileWithByteLimit,
  validateTempPngBuffer,
  validateTempPngMetadata,
} from "@/lib/exports/temp-export-guard";
import { uploadBufferToR2 } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

const MAX_SUBMISSION_BYTES = 10 * 1024 * 1024;

const submissionMetaSchema = z.object({
  title: z.string().trim().min(2, "Tên khung cần ít nhất 2 ký tự.").max(80),
  layoutPreset: z.enum(["1x4", "2x2", "2x3"]),
  categorySuggestion: z.string().trim().max(50).default(""),
  creatorName: z.string().trim().max(60).default(""),
  creatorContact: z.string().trim().max(120).default(""),
  note: z.string().trim().max(300).default(""),
});

function readPngDimensions(bytes: Uint8Array): { width: number; height: number } {
  if (bytes.length < 24) return { width: 600, height: 1800 };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  if (width < 100 || height < 100 || width > 8000 || height > 8000) {
    return { width: 600, height: 1800 };
  }
  return { width, height };
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rate = checkTempExportRateLimit(`submission:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Bạn gửi khung hơi nhanh. Vui lòng đợi một lát rồi thử lại." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không đúng định dạng form." },
      { status: 400 },
    );
  }

  const parsedMeta = submissionMetaSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    layoutPreset: String(formData.get("layoutPreset") ?? "1x4"),
    categorySuggestion: String(formData.get("categorySuggestion") ?? ""),
    creatorName: String(formData.get("creatorName") ?? ""),
    creatorContact: String(formData.get("creatorContact") ?? ""),
    note: String(formData.get("note") ?? ""),
  });

  if (!parsedMeta.success) {
    return NextResponse.json(
      { error: parsedMeta.error.issues[0]?.message ?? "Thông tin khung chưa hợp lệ." },
      { status: 400 },
    );
  }

  const rawFile = formData.get("file");
  if (!(rawFile instanceof File)) {
    return NextResponse.json(
      { error: "Vui lòng chọn tệp khung định dạng .PNG." },
      { status: 400 },
    );
  }

  const metaCheck = validateTempPngMetadata({
    mimeType: rawFile.type || "image/png",
    size: rawFile.size,
  });
  if (!metaCheck.ok) {
    return NextResponse.json({ error: metaCheck.error }, { status: metaCheck.status });
  }

  const readRes = await readFileWithByteLimit(rawFile, MAX_SUBMISSION_BYTES);
  if (!readRes.ok) {
    return NextResponse.json(
      { error: "File khung PNG vượt quá giới hạn 10MB." },
      { status: 413 },
    );
  }

  const validated = validateTempPngBuffer({
    mimeType: rawFile.type || "image/png",
    bytes: readRes.bytes,
  });
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: validated.status });
  }

  const { width, height } = readPngDimensions(validated.bytes);
  const r2Key = `submissions/${randomUUID()}.png`;

  try {
    const { publicUrl: imageUrl } = await uploadBufferToR2({
      key: r2Key,
      body: Buffer.from(validated.bytes),
      contentType: "image/png",
      cacheControl: "public, max-age=31536000, immutable",
    });

    const db = getDb();
    const [created] = await db
      .insert(frameSubmissions)
      .values({
        title: parsedMeta.data.title,
        layoutPreset: parsedMeta.data.layoutPreset,
        categorySuggestion: parsedMeta.data.categorySuggestion,
        creatorName: parsedMeta.data.creatorName,
        creatorContact: parsedMeta.data.creatorContact,
        note: parsedMeta.data.note,
        imageUrl,
        r2Key,
        canvasWidth: width,
        canvasHeight: height,
        status: "pending",
      })
      .returning({
        id: frameSubmissions.id,
        title: frameSubmissions.title,
        status: frameSubmissions.status,
      });

    return NextResponse.json(
      {
        data: created,
        message: "Đã gửi khung thành công! Khung sẽ xuất hiện trên KittyBooth sau khi duyệt.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/v1/frame-submissions]", err);
    return NextResponse.json(
      { error: "Chưa gửi được khung lúc này. Vui lòng thử lại sau." },
      { status: 500 },
    );
  }
}
