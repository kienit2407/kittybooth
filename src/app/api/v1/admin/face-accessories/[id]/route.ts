import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { updateFaceAccessorySchema } from "@/features/admin/core/face-ar-schemas";
import { positiveIntIdSchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { faceAccessories } from "@/lib/db/schema";
import { deleteR2Object } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID phụ kiện không hợp lệ." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = updateFaceAccessorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật phụ kiện không hợp lệ.",
      },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const payload: Partial<typeof faceAccessories.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.name !== undefined) payload.name = parsed.data.name;
    if (parsed.data.zone !== undefined) payload.zone = parsed.data.zone;
    if (parsed.data.renderMode !== undefined)
      payload.renderMode = parsed.data.renderMode;
    if (parsed.data.transformConfig !== undefined)
      payload.transformConfig = parsed.data.transformConfig;
    if (parsed.data.isActive !== undefined) payload.isActive = parsed.data.isActive;
    if (parsed.data.sortOrder !== undefined)
      payload.sortOrder = parsed.data.sortOrder;

    const [updated] = await db
      .update(faceAccessories)
      .set(payload)
      .where(eq(faceAccessories.id, parsedId.data))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy phụ kiện." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/face-accessories/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể cập nhật phụ kiện." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID phụ kiện không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(faceAccessories)
      .where(eq(faceAccessories.id, parsedId.data))
      .returning({
        id: faceAccessories.id,
        r2Key: faceAccessories.r2Key,
        thumbnailR2Key: faceAccessories.thumbnailR2Key,
      });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy phụ kiện để xóa." },
        { status: 404 },
      );
    }

    const keys = [deleted.r2Key, deleted.thumbnailR2Key].filter(
      (k): k is string => Boolean(k),
    );
    await Promise.allSettled(keys.map((key) => deleteR2Object(key)));

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/face-accessories/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xóa phụ kiện." },
      { status: 500 },
    );
  }
}
