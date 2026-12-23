import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { POSE_CATEGORIES } from "@/features/studio/core/pose-catalog";
import { getDb } from "@/lib/db";
import { poses } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const publicPosesQuerySchema = z.object({
  category: z.enum(POSE_CATEGORIES).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawCategory = searchParams.get("category")?.trim().toLowerCase();
  const parsed = publicPosesQuerySchema.safeParse({
    category: rawCategory && rawCategory !== "all" ? rawCategory : undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_QUERY",
        message: "Nhóm pose không hợp lệ (chỉ nhận solo, couple, group, idol).",
      },
      { status: 400 },
    );
  }

  const conditions: SQL[] = [eq(poses.isActive, true)];
  if (parsed.data.category) {
    conditions.push(eq(poses.category, parsed.data.category));
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: poses.id,
        title: poses.title,
        category: poses.category,
        imageUrl: poses.imageUrl,
        sortOrder: poses.sortOrder,
        createdAt: poses.createdAt,
      })
      .from(poses)
      .where(and(...conditions))
      .orderBy(asc(poses.sortOrder), desc(poses.createdAt));

    return NextResponse.json(
      { data: rows },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/v1/poses]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách ảnh mẫu tạo dáng." },
      { status: 500 },
    );
  }
}
