import { and, asc, eq, type SQL } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { FACE_ACCESSORY_ZONES } from "@/features/studio/core/face-ar-types";
import { getDb } from "@/lib/db";
import { faceAccessories } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawZone = searchParams.get("zone")?.trim().toLowerCase();

  const conditions: SQL[] = [eq(faceAccessories.isActive, true)];
  if (rawZone && rawZone !== "all") {
    if (!(FACE_ACCESSORY_ZONES as readonly string[]).includes(rawZone)) {
      return NextResponse.json(
        { error: "INVALID_ZONE", message: "Vùng phụ kiện không hợp lệ." },
        { status: 400 },
      );
    }
    conditions.push(eq(faceAccessories.zone, rawZone));
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: faceAccessories.id,
        slug: faceAccessories.slug,
        name: faceAccessories.name,
        zone: faceAccessories.zone,
        renderMode: faceAccessories.renderMode,
        assetUrl: faceAccessories.assetUrl,
        thumbnailUrl: faceAccessories.thumbnailUrl,
        transformConfig: faceAccessories.transformConfig,
        isActive: faceAccessories.isActive,
        sortOrder: faceAccessories.sortOrder,
      })
      .from(faceAccessories)
      .where(and(...conditions))
      .orderBy(asc(faceAccessories.sortOrder), asc(faceAccessories.id));

    const r2Public = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

    return NextResponse.json(
      {
        data: rows,
        meta: {
          mediapipeBaseUrl: r2Public ? `${r2Public}/mediapipe` : null,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/v1/face-accessories]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách phụ kiện AR." },
      { status: 500 },
    );
  }
}
