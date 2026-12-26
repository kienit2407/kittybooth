import { and, desc, eq, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminFrameSelectFields,
  buildAdminFrameConditions,
} from "@/features/admin/core/frame-query";
import {
  adminFramesQuerySchema,
  createFrameSchema,
  normalizeSlotList,
} from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { categories, frames } from "@/lib/db/schema";
import { isAllowedR2AssetUrl } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const value = searchParams.get(key)?.trim();
  return value ? value : undefined;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const parsed = adminFramesQuerySchema.safeParse({
    is_verified: pickParam(searchParams, "is_verified") ?? "all",
    visibility: pickParam(searchParams, "visibility"),
    category: pickParam(searchParams, "category"),
    shape: pickParam(searchParams, "shape"),
    layout: pickParam(searchParams, "layout"),
    q: pickParam(searchParams, "q"),
    page: pickParam(searchParams, "page"),
    limit: pickParam(searchParams, "limit"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_QUERY",
        message: "Tham số lọc khung ảnh không hợp lệ.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const { page, limit } = parsed.data;
  const conditions = buildAdminFrameConditions(parsed.data);

  try {
    const db = getDb();
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [countRows, summaryRows, rows] = await Promise.all([
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(frames)
        .innerJoin(categories, eq(frames.categoryId, categories.id))
        .where(whereClause),
      db
        .select({
          totalFrames: sql<number>`count(*)::int`,
          verifiedCount: sql<number>`count(*) filter (where ${frames.isVerified} = true)::int`,
          unverifiedCount: sql<number>`count(*) filter (where ${frames.isVerified} = false)::int`,
          publishedCount: sql<number>`count(*) filter (where ${frames.isPublished} = true)::int`,
          hiddenApprovedCount: sql<number>`count(*) filter (where ${frames.isVerified} = true and ${frames.isPublished} = false)::int`,
        })
        .from(frames),
      db
        .select(adminFrameSelectFields)
        .from(frames)
        .innerJoin(categories, eq(frames.categoryId, categories.id))
        .where(whereClause)
        .orderBy(desc(frames.updatedAt), desc(frames.id))
        .limit(limit)
        .offset(offset),
    ]);

    const total = countRows[0]?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const summary = summaryRows[0] ?? {
      totalFrames: 0,
      verifiedCount: 0,
      unverifiedCount: 0,
      publishedCount: 0,
      hiddenApprovedCount: 0,
    };

    return NextResponse.json({
      data: rows.map((row) => ({ ...row, slotCount: row.slots.length })),
      pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
      summary,
    });
  } catch (err) {
    console.error("[GET /api/v1/admin/frames]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách khung ảnh." },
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

  const parsed = createFrameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu khung ảnh không hợp lệ.",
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
    const [cat] = await db
      .select({ id: categories.id, name: categories.name, slug: categories.slug })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1);

    if (!cat) {
      return NextResponse.json(
        { error: "CATEGORY_NOT_FOUND", message: "Danh mục đã chọn không tồn tại." },
        { status: 404 },
      );
    }

    const existing = await db
      .select({ id: frames.id })
      .from(frames)
      .where(eq(frames.sourceFilename, parsed.data.sourceFilename))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error: "DUPLICATE_FILENAME",
          message: "Tên tệp nguồn khung ảnh đã tồn tại trong hệ thống.",
        },
        { status: 409 },
      );
    }

    const normalizedSlots = normalizeSlotList(parsed.data.slots);

    if (
      !isAllowedR2AssetUrl(parsed.data.imageUrl) ||
      !isAllowedR2AssetUrl(parsed.data.thumbnailUrl)
    ) {
      return NextResponse.json(
        {
          error: "INVALID_ASSET_ORIGIN",
          message: "URL khung ảnh và thumbnail phải thuộc Cloudflare R2 của KittyBooth.",
        },
        { status: 400 },
      );
    }

    const [created] = await db
      .insert(frames)
      .values({
        name: parsed.data.name,
        categoryId: parsed.data.categoryId,
        sourceFilename: parsed.data.sourceFilename,
        frameShape: parsed.data.frameShape,
        layoutType: parsed.data.layoutType,
        imageUrl: parsed.data.imageUrl,
        thumbnailUrl: parsed.data.thumbnailUrl,
        canvasWidth: parsed.data.canvasWidth,
        canvasHeight: parsed.data.canvasHeight,
        slots: normalizedSlots,
        isPro: false,
        isVerified: false,
        isPublished: false,
      })
      .returning();

    if (!created) {
      return NextResponse.json(
        { error: "DB_ERROR", message: "Không thể tạo khung ảnh mới." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { data: { ...created, slotCount: created.slots.length, category: cat } },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/v1/admin/frames]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tạo khung ảnh mới." },
      { status: 500 },
    );
  }
}
