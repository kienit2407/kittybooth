import { asc, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { boothPrint } from "@/features/studio/core/booth-layout";
import type { CaptureLayoutPresetId } from "@/features/studio/core/studio-types";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { COMMUNITY_FRAME_PREFIX } from "@/lib/frame-publication";
import { categories, frames, frameSubmissions } from "@/lib/db/schema";
import { deleteR2Object } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  action: z.enum(["approve", "reject"]),
  categoryId: z.number().int().positive().optional(),
});

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID khung đóng góp không hợp lệ." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Body JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_PAYLOAD", message: "Hành động duyệt không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [sub] = await db
      .select()
      .from(frameSubmissions)
      .where(eq(frameSubmissions.id, id))
      .limit(1);

    if (!sub) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung đóng góp." },
        { status: 404 },
      );
    }

    if (sub.status !== "pending") {
      return NextResponse.json(
        { error: "ALREADY_REVIEWED", message: "Khung đóng góp này đã được xử lý." },
        { status: 409 },
      );
    }

    if (parsed.data.action === "reject") {
      const [updated] = await db
        .update(frameSubmissions)
        .set({ status: "rejected" })
        .where(eq(frameSubmissions.id, id))
        .returning();
      return NextResponse.json({ data: updated });
    }

    // Approve: create frame record using submission PNG + default preset slots, then let admin fine-tune in Slot Editor
    let targetCategoryId = parsed.data.categoryId;
    if (!targetCategoryId) {
      const [firstCat] = await db
        .select({ id: categories.id })
        .from(categories)
        .orderBy(asc(categories.sortOrder), asc(categories.id))
        .limit(1);
      if (!firstCat) {
        return NextResponse.json(
          { error: "NO_CATEGORY", message: "Chưa có danh mục nào trong hệ thống." },
          { status: 400 },
        );
      }
      targetCategoryId = firstCat.id;
    }

    const preset: CaptureLayoutPresetId =
      sub.layoutPreset === "2x2" || sub.layoutPreset === "2x3"
        ? sub.layoutPreset
        : "1x4";
    const defaultSlots = [...boothPrint(preset).slots];

    const [createdFrame] = await db
      .insert(frames)
      .values({
        categoryId: targetCategoryId,
        sourceFilename: `${COMMUNITY_FRAME_PREFIX}${sub.id}_${Date.now()}.png`,
        name: sub.title,
        frameShape: "grid",
        layoutType: preset,
        imageUrl: sub.imageUrl,
        thumbnailUrl: sub.imageUrl,
        canvasWidth: sub.canvasWidth,
        canvasHeight: sub.canvasHeight,
        slots: defaultSlots,
        isPro: false,
        isVerified: false,
      })
      .returning({ id: frames.id });

    const [updated] = await db
      .update(frameSubmissions)
      .set({
        status: "approved",
        approvedFrameId: createdFrame?.id ?? null,
      })
      .where(eq(frameSubmissions.id, id))
      .returning();

    return NextResponse.json({
      data: updated,
      approvedFrameId: createdFrame?.id ?? null,
    });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/submissions/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xử lý yêu cầu duyệt khung." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [existing] = await db
      .select()
      .from(frameSubmissions)
      .where(eq(frameSubmissions.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung đóng góp." },
        { status: 404 },
      );
    }

    await db.delete(frameSubmissions).where(eq(frameSubmissions.id, id));

    // Only delete R2 object if it hasn't been promoted into the live frames catalog
    if (!existing.approvedFrameId && existing.r2Key) {
      await deleteR2Object(existing.r2Key).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/submissions/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xóa khung đóng góp." },
      { status: 500 },
    );
  }
}
