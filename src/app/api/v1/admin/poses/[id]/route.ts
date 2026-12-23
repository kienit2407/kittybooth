import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { updatePoseSchema } from "@/features/admin/core/pose-schemas";
import { positiveIntIdSchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { poses } from "@/lib/db/schema";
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
      { error: "INVALID_ID", message: "ID pose không hợp lệ." },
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

  const parsed = updatePoseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật pose không hợp lệ.",
      },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const payload: Partial<typeof poses.$inferInsert> = {};
    if (parsed.data.title !== undefined) payload.title = parsed.data.title;
    if (parsed.data.category !== undefined) payload.category = parsed.data.category;
    if (parsed.data.isActive !== undefined) payload.isActive = parsed.data.isActive;
    if (parsed.data.sortOrder !== undefined) payload.sortOrder = parsed.data.sortOrder;

    const [updated] = await db
      .update(poses)
      .set(payload)
      .where(eq(poses.id, parsedId.data))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy ảnh pose." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/poses/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể cập nhật ảnh pose." },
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
      { error: "INVALID_ID", message: "ID pose không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(poses)
      .where(eq(poses.id, parsedId.data))
      .returning({ id: poses.id, r2Key: poses.r2Key });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy ảnh pose để xóa." },
        { status: 404 },
      );
    }

    if (deleted.r2Key) {
      try {
        await deleteR2Object(deleted.r2Key);
      } catch (r2Err) {
        console.error("[DELETE /api/v1/admin/poses/[id]] R2 cleanup error:", r2Err);
      }
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/poses/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xóa ảnh pose." },
      { status: 500 },
    );
  }
}
