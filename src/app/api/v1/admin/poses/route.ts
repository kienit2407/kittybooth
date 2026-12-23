import crypto from "node:crypto";
import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminPosesQuerySchema,
  poseCategorySchema,
} from "@/features/admin/core/pose-schemas";
import {
  buildPoseR2Key,
  derivePoseTitleFromFilename,
  detectPoseImageFormat,
  POSE_MAX_BATCH_FILES,
  validatePoseUploadFile,
} from "@/features/studio/core/pose-catalog";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { poses } from "@/lib/db/schema";
import { deleteR2Object, uploadBufferToR2 } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const rawCategory = searchParams.get("category")?.trim().toLowerCase();
  const parsed = adminPosesQuerySchema.safeParse({
    category: rawCategory || undefined,
    is_active: searchParams.get("is_active")?.trim() || "all",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_QUERY", message: "Tham số lọc pose không hợp lệ." },
      { status: 400 },
    );
  }

  const conditions: SQL[] = [];
  if (parsed.data.category && parsed.data.category !== "all") {
    conditions.push(eq(poses.category, parsed.data.category));
  }
  if (parsed.data.is_active === "true") {
    conditions.push(eq(poses.isActive, true));
  }
  if (parsed.data.is_active === "false") {
    conditions.push(eq(poses.isActive, false));
  }

  try {
    const db = getDb();
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await db
      .select()
      .from(poses)
      .where(whereClause)
      .orderBy(asc(poses.sortOrder), desc(poses.createdAt));

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("[GET /api/v1/admin/poses]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách pose." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "INVALID_FORM_DATA", message: "Dữ liệu tải lên không hợp lệ." },
      { status: 400 },
    );
  }

  const rawCategory = String(formData.get("category") ?? "solo")
    .trim()
    .toLowerCase();
  const parsedCategory = poseCategorySchema.safeParse(rawCategory);
  if (!parsedCategory.success) {
    return NextResponse.json(
      { error: "INVALID_CATEGORY", message: "Nhóm pose không hợp lệ." },
      { status: 400 },
    );
  }

  const rawFiles = [
    ...formData.getAll("files"),
    ...formData.getAll("file"),
  ].filter((entry): entry is File => entry instanceof File);

  if (rawFiles.length === 0) {
    return NextResponse.json(
      { error: "NO_FILES", message: "Vui lòng chọn ít nhất 1 ảnh pose." },
      { status: 400 },
    );
  }

  if (rawFiles.length > POSE_MAX_BATCH_FILES) {
    return NextResponse.json(
      {
        error: "TOO_MANY_FILES",
        message: `Chỉ tải lên tối đa ${POSE_MAX_BATCH_FILES} ảnh mỗi lần.`,
      },
      { status: 400 },
    );
  }

  const customTitle = String(formData.get("title") ?? "").trim();
  const sortOrderRaw = Number(formData.get("sortOrder") ?? 0);
  const baseSortOrder =
    Number.isFinite(sortOrderRaw) && sortOrderRaw >= 0
      ? Math.min(9999, Math.trunc(sortOrderRaw))
      : 0;

  const prepared: Array<{
    title: string;
    buffer: Buffer;
    mime: string;
    key: string;
  }> = [];

  for (const file of rawFiles) {
    const check = validatePoseUploadFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!check.ok) {
      return NextResponse.json(
        { error: "INVALID_FILE", message: check.message },
        { status: 400 },
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectPoseImageFormat(bytes);
    if (!detected) {
      return NextResponse.json(
        {
          error: "INVALID_IMAGE_MAGIC",
          message: `Nội dung tệp "${file.name}" không phải ảnh JPG, PNG hoặc WebP hợp lệ.`,
        },
        { status: 400 },
      );
    }

    const token = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const title =
      rawFiles.length === 1 && customTitle
        ? customTitle.slice(0, 80)
        : derivePoseTitleFromFilename(file.name);

    prepared.push({
      title,
      buffer: Buffer.from(bytes),
      mime: detected.mime,
      key: buildPoseR2Key(file.name, detected.ext, token),
    });
  }

  const uploadedKeys: string[] = [];
  try {
    const uploaded = await Promise.all(
      prepared.map(async (item, idx) => {
        const res = await uploadBufferToR2({
          key: item.key,
          body: item.buffer,
          contentType: item.mime,
        });
        uploadedKeys.push(res.key);
        return {
          title: item.title,
          category: parsedCategory.data,
          imageUrl: res.publicUrl,
          r2Key: res.key,
          isActive: true,
          sortOrder: baseSortOrder + idx,
        };
      }),
    );

    const db = getDb();
    const created = await db.insert(poses).values(uploaded).returning();
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/v1/admin/poses]", err);
    await Promise.allSettled(uploadedKeys.map((key) => deleteR2Object(key)));
    return NextResponse.json(
      {
        error: "UPLOAD_ERROR",
        message: "Không thể tải ảnh pose lên R2 hoặc lưu cơ sở dữ liệu.",
      },
      { status: 500 },
    );
  }
}
