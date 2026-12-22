import { and, asc, eq, ilike, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { stickers } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const stickersQuerySchema = z.object({
  category: z.string().trim().min(1).max(40).optional(),
  q: z.string().trim().min(1).max(80).optional(),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key)?.trim();
  return val ? val : undefined;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = stickersQuerySchema.safeParse({
    category: pickParam(searchParams, "category"),
    q: pickParam(searchParams, "q"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Tham số truy vấn sticker không hợp lệ.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { category, q } = parsed.data;
  const conditions: SQL[] = [eq(stickers.isActive, true)];

  if (category) {
    conditions.push(eq(stickers.category, category.toLowerCase()));
  }

  if (q) {
    const pattern = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(ilike(stickers.name, pattern));
  }

  try {
    const db = getDb();
    const [rows, categoryRows] = await Promise.all([
      db
        .select({
          id: stickers.id,
          name: stickers.name,
          category: stickers.category,
          imageUrl: stickers.imageUrl,
          sortOrder: stickers.sortOrder,
        })
        .from(stickers)
        .where(and(...conditions))
        .orderBy(asc(stickers.sortOrder), asc(stickers.id)),
      db
        .selectDistinct({ category: stickers.category })
        .from(stickers)
        .where(eq(stickers.isActive, true))
        .orderBy(asc(stickers.category)),
    ]);

    return NextResponse.json(
      {
        data: rows,
        categories: categoryRows.map((row) => row.category),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/v1/stickers]", err);
    return NextResponse.json(
      { error: "Không thể tải danh sách sticker." },
      { status: 500 },
    );
  }
}
