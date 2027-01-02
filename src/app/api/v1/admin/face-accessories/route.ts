import crypto from "node:crypto";
import { and, asc, eq, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  accessoryTransformSchema,
  detectAccessoryAssetFormat,
  MAX_ACCESSORY_FILE_BYTES,
  MAX_THUMB_FILE_BYTES,
  slugifyVietnamese,
} from "@/features/admin/core/face-ar-schemas";
import {
  DEFAULT_ACCESSORY_TRANSFORM,
  FACE_ACCESSORY_RENDER_MODES,
  FACE_ACCESSORY_ZONES,
  type FaceAccessoryRenderMode,
  type FaceAccessoryZone,
} from "@/features/studio/core/face-ar-types";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { faceAccessories } from "@/lib/db/schema";
import { deleteR2Object, uploadBufferToR2 } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const zone = searchParams.get("zone")?.trim().toLowerCase();
  const active = searchParams.get("is_active")?.trim().toLowerCase();

  const conditions: SQL[] = [];
  if (zone && zone !== "all" && (FACE_ACCESSORY_ZONES as readonly string[]).includes(zone)) {
    conditions.push(eq(faceAccessories.zone, zone));
  }
  if (active === "true") conditions.push(eq(faceAccessories.isActive, true));
  if (active === "false") conditions.push(eq(faceAccessories.isActive, false));

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(faceAccessories)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(faceAccessories.zone), asc(faceAccessories.sortOrder), asc(faceAccessories.id));

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("[GET /api/v1/admin/face-accessories]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách phụ kiện." },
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
      { error: "INVALID_FORM", message: "Dữ liệu tải lên không hợp lệ." },
      { status: 400 },
    );
  }

  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  if (!name) {
    return NextResponse.json(
      { error: "MISSING_NAME", message: "Vui lòng nhập tên phụ kiện." },
      { status: 400 },
    );
  }

  const rawZone = String(formData.get("zone") ?? "head_top").trim().toLowerCase();
  if (!(FACE_ACCESSORY_ZONES as readonly string[]).includes(rawZone)) {
    return NextResponse.json(
      { error: "INVALID_ZONE", message: "Vùng phụ kiện không hợp lệ." },
      { status: 400 },
    );
  }
  const zone = rawZone as FaceAccessoryZone;

  const rawMode = String(formData.get("renderMode") ?? "glb_3d").trim().toLowerCase();
  if (!(FACE_ACCESSORY_RENDER_MODES as readonly string[]).includes(rawMode)) {
    return NextResponse.json(
      { error: "INVALID_MODE", message: "Chế độ hiển thị không hợp lệ." },
      { status: 400 },
    );
  }
  const renderMode = rawMode as FaceAccessoryRenderMode;

  const assetFile = formData.get("file");
  if (!(assetFile instanceof File) || assetFile.size === 0) {
    return NextResponse.json(
      { error: "MISSING_FILE", message: "Vui lòng chọn tệp phụ kiện (.glb hoặc .png)." },
      { status: 400 },
    );
  }
  if (assetFile.size > MAX_ACCESSORY_FILE_BYTES) {
    return NextResponse.json(
      { error: "FILE_TOO_LARGE", message: "Tệp phụ kiện vượt quá 12 MB." },
      { status: 400 },
    );
  }

  const assetBytes = new Uint8Array(await assetFile.arrayBuffer());
  const detected = detectAccessoryAssetFormat(assetBytes, assetFile.name);
  if (!detected) {
    return NextResponse.json(
      { error: "INVALID_FILE", message: "Chỉ hỗ trợ định dạng .glb, .png hoặc .webp hợp lệ." },
      { status: 400 },
    );
  }
  if (renderMode === "glb_3d" && detected.ext !== "glb") {
    return NextResponse.json(
      { error: "MODE_MISMATCH", message: "Chế độ 3D GLB yêu cầu tệp .glb." },
      { status: 400 },
    );
  }
  if (renderMode !== "glb_3d" && detected.ext === "glb") {
    return NextResponse.json(
      { error: "MODE_MISMATCH", message: "Chế độ ảnh Face-Mesh / 2.5D yêu cầu tệp .png hoặc .webp." },
      { status: 400 },
    );
  }

  let transformConfig = DEFAULT_ACCESSORY_TRANSFORM;
  const rawTransform = formData.get("transformConfig");
  if (typeof rawTransform === "string" && rawTransform.trim()) {
    try {
      const parsedT = accessoryTransformSchema.safeParse(JSON.parse(rawTransform));
      if (parsedT.success) transformConfig = parsedT.data;
    } catch {
      // Keep default transform
    }
  }

  const sortOrderRaw = Number(formData.get("sortOrder") ?? 100);
  const sortOrder = Number.isFinite(sortOrderRaw)
    ? Math.max(0, Math.min(9999, Math.trunc(sortOrderRaw)))
    : 100;

  const baseSlug = slugifyVietnamese(name) || "accessory";
  const token = crypto.randomUUID().slice(0, 6);
  const slug = `${baseSlug}-${token}`.slice(0, 60);
  const uploadedKeys: string[] = [];

  try {
    const assetKey = `accessories/${zone}/${slug}.${detected.ext}`;
    const uploadedAsset = await uploadBufferToR2({
      key: assetKey,
      body: Buffer.from(assetBytes),
      contentType: detected.mime,
    });
    uploadedKeys.push(uploadedAsset.key);

    let thumbnailUrl: string | null =
      detected.ext !== "glb" ? uploadedAsset.publicUrl : null;
    let thumbnailR2Key: string | null = null;

    const thumbFile = formData.get("thumbnail");
    if (thumbFile instanceof File && thumbFile.size > 0 && thumbFile.size <= MAX_THUMB_FILE_BYTES) {
      const thumbBytes = new Uint8Array(await thumbFile.arrayBuffer());
      const thumbFmt = detectAccessoryAssetFormat(thumbBytes, thumbFile.name);
      if (thumbFmt && thumbFmt.ext !== "glb") {
        const tKey = `accessories/thumbs/${slug}.${thumbFmt.ext}`;
        const uploadedThumb = await uploadBufferToR2({
          key: tKey,
          body: Buffer.from(thumbBytes),
          contentType: thumbFmt.mime,
        });
        uploadedKeys.push(uploadedThumb.key);
        thumbnailUrl = uploadedThumb.publicUrl;
        thumbnailR2Key = uploadedThumb.key;
      }
    }

    const db = getDb();
    const [created] = await db
      .insert(faceAccessories)
      .values({
        slug,
        name,
        zone,
        renderMode,
        assetUrl: uploadedAsset.publicUrl,
        r2Key: uploadedAsset.key,
        thumbnailUrl,
        thumbnailR2Key,
        transformConfig,
        isActive: true,
        sortOrder,
      })
      .returning();

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/v1/admin/face-accessories]", err);
    await Promise.allSettled(uploadedKeys.map((k) => deleteR2Object(k)));
    return NextResponse.json(
      { error: "UPLOAD_ERROR", message: "Không thể tải phụ kiện lên R2 hoặc lưu DB." },
      { status: 500 },
    );
  }
}
