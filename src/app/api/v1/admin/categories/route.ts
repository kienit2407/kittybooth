import { asc, eq, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { createCategorySchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { categories, frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        sortOrder: categories.sortOrder,
        isActive: categories.isActive,
        createdAt: categories.createdAt,
        frameCount: sql<number>`count(${frames.id})::int`,
        unverifiedCount: sql<number>`count(${frames.id}) filter (where ${frames.isVerified} = false)::int`,
      })
      .from(categories)
      .leftJoin(frames, eq(frames.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(asc(categories.sortOrder), asc(categories.id));

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("[GET /api/v1/admin/categories]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách danh mục." },
      { status: 500 },
    );
  }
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

  const parsed = createCategorySchema.safeParse(body);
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
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, parsed.data.slug))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error: "DUPLICATE_SLUG",
          message: `Slug "${parsed.data.slug}" đã được sử dụng cho danh mục khác.`,
        },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(categories)
      .values({
        name: parsed.data.name,
        slug: parsed.data.slug,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .returning();

    return NextResponse.json(
      {
        data: {
          ...created,
          frameCount: 0,
          unverifiedCount: 0,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/v1/admin/categories]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tạo danh mục mới." },
      { status: 500 },
    );
  }
}
