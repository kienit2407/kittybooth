import { and, eq, ne, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  positiveIntIdSchema,
  updateCategorySchema,
} from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { categories, frames } from "@/lib/db/schema";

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
      { error: "INVALID_ID", message: "ID danh mục không hợp lệ." },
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

  const parsed = updateCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu danh mục không hợp lệ.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    if (parsed.data.slug) {
      const conflict = await db
        .select({ id: categories.id })
        .from(categories)
        .where(
          and(
            eq(categories.slug, parsed.data.slug),
            ne(categories.id, parsedId.data),
          ),
        )
        .limit(1);

      if (conflict.length > 0) {
        return NextResponse.json(
          {
            error: "DUPLICATE_SLUG",
            message: `Slug "${parsed.data.slug}" đã thuộc về danh mục khác.`,
          },
          { status: 409 },
        );
      }
    }

    const updatePayload: Partial<typeof categories.$inferInsert> = {};
    if (parsed.data.name !== undefined) updatePayload.name = parsed.data.name;
    if (parsed.data.slug !== undefined) updatePayload.slug = parsed.data.slug;
    if (parsed.data.sortOrder !== undefined) updatePayload.sortOrder = parsed.data.sortOrder;
    if (parsed.data.isActive !== undefined) updatePayload.isActive = parsed.data.isActive;

    const [updated] = await db
      .update(categories)
      .set(updatePayload)
      .where(eq(categories.id, parsedId.data))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy danh mục." },
        { status: 404 },
      );
    }

    const [counts] = await db
      .select({
        frameCount: sql<number>`count(*)::int`,
        unverifiedCount: sql<number>`count(*) filter (where ${frames.isVerified} = false)::int`,
      })
      .from(frames)
      .where(eq(frames.categoryId, parsedId.data));

    return NextResponse.json({
      data: {
        ...updated,
        frameCount: counts?.frameCount ?? 0,
        unverifiedCount: counts?.unverifiedCount ?? 0,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/categories/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể cập nhật danh mục." },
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
      { error: "INVALID_ID", message: "ID danh mục không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [countRow] = await db
      .select({ frameCount: sql<number>`count(*)::int` })
      .from(frames)
      .where(eq(frames.categoryId, parsedId.data));

    const frameCount = countRow?.frameCount ?? 0;
    if (frameCount > 0) {
      return NextResponse.json(
        {
          error: "CATEGORY_IN_USE",
          message: `Không thể xoá danh mục vì vẫn còn ${frameCount} khung ảnh đang sử dụng danh mục này. Hãy chuyển hoặc xoá khung ảnh trước.`,
        },
        { status: 409 },
      );
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, parsedId.data))
      .returning({ id: categories.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy danh mục để xoá." },
        { status: 404 },
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/categories/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xoá danh mục." },
      { status: 500 },
    );
  }
}
