import { and, asc, eq, ilike, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminStickersQuerySchema,
  createStickerSchema,
} from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { stickers } from "@/lib/db/schema";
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
  const parsed = adminStickersQuerySchema.safeParse({
    category: pickParam(searchParams, "category"),
    q: pickParam(searchParams, "q"),
    is_active: pickParam(searchParams, "is_active") ?? "all",
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_QUERY",
        message: "Tham số lọc sticker không hợp lệ.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const { category, q, is_active } = parsed.data;
  const conditions: SQL[] = [];

  if (category) conditions.push(eq(stickers.category, category.toLowerCase()));
  if (is_active === "true") conditions.push(eq(stickers.isActive, true));
  if (is_active === "false") conditions.push(eq(stickers.isActive, false));
  if (q) {
    const pattern = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(ilike(stickers.name, pattern));
  }

  try {
    const db = getDb();
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [rows, categoryRows] = await Promise.all([
      db
        .select()
        .from(stickers)
        .where(whereClause)
        .orderBy(asc(stickers.sortOrder), asc(stickers.id)),
      db
        .selectDistinct({ category: stickers.category })
        .from(stickers)
        .orderBy(asc(stickers.category)),
    ]);

    return NextResponse.json({
      data: rows,
      categories: categoryRows.map((row) => row.category),
    });
  } catch (err) {
    console.error("[GET /api/v1/admin/stickers]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách sticker." },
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

  const parsed = createStickerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu sticker không hợp lệ.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  if (!isAllowedR2AssetUrl(parsed.data.imageUrl)) {
    return NextResponse.json(
      {
        error: "INVALID_ASSET_ORIGIN",
        message: "URL sticker phải thuộc Cloudflare R2 của KittyBooth.",
      },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(stickers)
      .values({
        name: parsed.data.name,
        category: parsed.data.category,
        imageUrl: parsed.data.imageUrl,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .returning();

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/v1/admin/stickers]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tạo sticker mới." },
      { status: 500 },
    );
  }
}
