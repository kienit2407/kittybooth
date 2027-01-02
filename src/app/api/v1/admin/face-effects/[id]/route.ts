import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { updateFaceEffectSchema } from "@/features/admin/core/face-ar-schemas";
import { positiveIntIdSchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { faceEffects } from "@/lib/db/schema";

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
      { error: "INVALID_ID", message: "ID hiệu ứng không hợp lệ." },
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

  const parsed = updateFaceEffectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const payload: Partial<typeof faceEffects.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.name !== undefined) payload.name = parsed.data.name;
    if (parsed.data.category !== undefined) payload.category = parsed.data.category;
    if (parsed.data.shaderParams !== undefined)
      payload.shaderParams = parsed.data.shaderParams;
    if (parsed.data.defaultIntensity !== undefined)
      payload.defaultIntensity = parsed.data.defaultIntensity;
    if (parsed.data.isActive !== undefined) payload.isActive = parsed.data.isActive;
    if (parsed.data.sortOrder !== undefined)
      payload.sortOrder = parsed.data.sortOrder;

    const [updated] = await db
      .update(faceEffects)
      .set(payload)
      .where(eq(faceEffects.id, parsedId.data))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy hiệu ứng." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/face-effects/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể cập nhật hiệu ứng." },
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
      { error: "INVALID_ID", message: "ID hiệu ứng không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(faceEffects)
      .where(eq(faceEffects.id, parsedId.data))
      .returning({ id: faceEffects.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy hiệu ứng để xóa." },
        { status: 404 },
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/face-effects/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xóa hiệu ứng." },
      { status: 500 },
    );
  }
}
