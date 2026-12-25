import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { categories, frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const framesQuerySchema = z.object({
  category: z.string().trim().min(1).max(64).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  shape: z.enum(["square", "bigrectangle", "grid", "custom"]).optional(),
  layout: z.enum(["standard", "custom_5"]).optional(),
  preset: z.enum(["1x4", "2x2", "2x3"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).optional(),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key)?.trim();
  return val ? val : undefined;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = framesQuerySchema.safeParse({
    category: pickParam(searchParams, "category"),
    q: pickParam(searchParams, "q"),
    shape: pickParam(searchParams, "shape"),
    layout: pickParam(searchParams, "layout"),
    preset: pickParam(searchParams, "preset"),
    page: pickParam(searchParams, "page"),
    limit: pickParam(searchParams, "limit"),
    offset: pickParam(searchParams, "offset"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Tham số truy vấn khung ảnh không hợp lệ.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { category, q, shape, layout, preset, page, limit, offset: explicitOffset } = parsed.data;
  const conditions: SQL[] = [eq(categories.isActive, true), publicFrameVisibility()];

  if (category) {
    if (/^\d+$/.test(category)) {
      conditions.push(eq(categories.id, Number(category)));
    } else {
      conditions.push(eq(categories.slug, category.toLowerCase()));
    }
  }

  if (q) {
    const pattern = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    const searchCond = or(ilike(frames.name, pattern), ilike(categories.name, pattern));
    if (searchCond) {
      conditions.push(searchCond);
    }
  }

  if (shape) {
    conditions.push(eq(frames.frameShape, shape));
  }

  if (layout) {
    conditions.push(eq(frames.layoutType, layout));
  }

  if (preset === "1x4") {
    conditions.push(
      sql`jsonb_array_length(${frames.slots}) = 4 AND (${frames.canvasWidth}::float / NULLIF(${frames.canvasHeight}, 0)) < 0.5`,
    );
  } else if (preset === "2x2") {
    conditions.push(
      sql`jsonb_array_length(${frames.slots}) = 4 AND (${frames.canvasWidth}::float / NULLIF(${frames.canvasHeight}, 0)) >= 0.5`,
    );
  } else if (preset === "2x3") {
    conditions.push(sql`jsonb_array_length(${frames.slots}) = 6`);
  }

  try {
    const db = getDb();
    const whereClause = and(...conditions);
    const offset = explicitOffset ?? (page - 1) * limit;

    const [countRows, rows] = await Promise.all([
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(frames)
        .innerJoin(categories, eq(frames.categoryId, categories.id))
        .where(whereClause),
      db
        .select({
          id: frames.id,
          name: frames.name,
          sourceFilename: frames.sourceFilename,
          frameShape: frames.frameShape,
          layoutType: frames.layoutType,
          imageUrl: frames.imageUrl,
          thumbnailUrl: frames.thumbnailUrl,
          canvasWidth: frames.canvasWidth,
          canvasHeight: frames.canvasHeight,
          slots: frames.slots,
          isPro: frames.isPro,
          isVerified: frames.isVerified,
          createdAt: frames.createdAt,
          category: {
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
          },
        })
        .from(frames)
        .innerJoin(categories, eq(frames.categoryId, categories.id))
        .where(whereClause)
        .orderBy(desc(frames.id))
        .limit(limit)
        .offset(offset),
    ]);

    const total = countRows[0]?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const hasMore = offset + rows.length < total;

    return NextResponse.json(
      {
        data: rows.map((row) => ({
          ...row,
          slotCount: row.slots.length,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasMore,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/v1/frames]", err);
    return NextResponse.json(
      { error: "Không thể tải danh sách khung ảnh." },
      { status: 500 },
    );
  }
}
