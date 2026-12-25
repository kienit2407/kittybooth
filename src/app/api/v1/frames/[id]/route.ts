import { and, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { publicFrameVisibility } from "@/lib/db/frame-visibility";
import { categories, frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const frameIdParamSchema = z.coerce.number().int().min(1).max(2_147_483_647);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const parsedId = /^\d+$/.test(id) ? frameIdParamSchema.safeParse(id) : null;
  if (!parsedId?.success) {
    return NextResponse.json(
      { error: "Mã khung ảnh không hợp lệ." },
      { status: 400 },
    );
  }

  const frameId = parsedId.data;

  try {
    const db = getDb();
    const rows = await db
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
      .where(and(eq(frames.id, frameId), eq(categories.isActive, true), publicFrameVisibility()))
      .limit(1);

    const row = rows[0];
    if (!row) {
      return NextResponse.json(
        { error: "Không tìm thấy khung ảnh yêu cầu." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        data: {
          ...row,
          slotCount: row.slots.length,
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
    console.error("[GET /api/v1/frames/[id]]", err);
    return NextResponse.json(
      { error: "Không thể tải chi tiết khung ảnh." },
      { status: 500 },
    );
  }
}
