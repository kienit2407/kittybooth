import { and, asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { categories, frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        sortOrder: categories.sortOrder,
        frameCount: sql<number>`count(${frames.id})::int`,
      })
      .from(categories)
      .leftJoin(frames, and(eq(frames.categoryId, categories.id), publicFrameVisibility()))
      .where(eq(categories.isActive, true))
      .groupBy(categories.id)
      .orderBy(asc(categories.sortOrder), asc(categories.id));

    return NextResponse.json(
      { data: rows },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/v1/categories]", err);
    return NextResponse.json(
      { error: "Không thể tải danh sách danh mục khung ảnh." },
      { status: 500 },
    );
  }
}
