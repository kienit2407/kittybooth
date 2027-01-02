import crypto from "node:crypto";
import { asc } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  createFaceEffectSchema,
  slugifyVietnamese,
} from "@/features/admin/core/face-ar-schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { faceEffects } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(faceEffects)
      .orderBy(asc(faceEffects.sortOrder), asc(faceEffects.id));
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("[GET /api/v1/admin/face-effects]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách hiệu ứng." },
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

  const parsed = createFaceEffectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu hiệu ứng không hợp lệ.",
      },
      { status: 400 },
    );
  }

  const baseSlug =
    parsed.data.slug ||
    slugifyVietnamese(parsed.data.name) ||
    `effect-${crypto.randomUUID().slice(0, 6)}`;

  try {
    const db = getDb();
    const [created] = await db
      .insert(faceEffects)
      .values({
        slug: `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`.slice(0, 60),
        name: parsed.data.name,
        category: parsed.data.category,
        shaderParams: parsed.data.shaderParams,
        defaultIntensity: parsed.data.defaultIntensity,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
      })
      .returning();

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/v1/admin/face-effects]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tạo hiệu ứng mới." },
      { status: 500 },
    );
  }
}
