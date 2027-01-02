import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { faceEffects } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select({
        id: faceEffects.id,
        slug: faceEffects.slug,
        name: faceEffects.name,
        category: faceEffects.category,
        shaderParams: faceEffects.shaderParams,
        defaultIntensity: faceEffects.defaultIntensity,
        thumbnailUrl: faceEffects.thumbnailUrl,
        isActive: faceEffects.isActive,
        sortOrder: faceEffects.sortOrder,
      })
      .from(faceEffects)
      .where(eq(faceEffects.isActive, true))
      .orderBy(asc(faceEffects.sortOrder), asc(faceEffects.id));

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
    console.error("[GET /api/v1/face-effects]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách hiệu ứng khuôn mặt." },
      { status: 500 },
    );
  }
}
