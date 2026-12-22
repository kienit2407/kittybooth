import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { adminFrameSelectFields } from "@/features/admin/core/frame-query";
import {
  normalizeSlotList,
  positiveIntIdSchema,
  updateFrameSchema,
} from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { categories, frames } from "@/lib/db/schema";
import { isAllowedR2AssetUrl } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function fetchFrameWithCategory(id: number) {
  const db = getDb();
  const rows = await db
    .select(adminFrameSelectFields)
    .from(frames)
    .innerJoin(categories, eq(frames.categoryId, categories.id))
    .where(eq(frames.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID khung ảnh không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const frame = await fetchFrameWithCategory(parsedId.data);
    if (!frame) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung ảnh." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      data: { ...frame, slotCount: frame.slots.length },
    });
  } catch (err) {
    console.error("[GET /api/v1/admin/frames/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải chi tiết khung ảnh." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID khung ảnh không hợp lệ." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = updateFrameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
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
    if (
      (parsed.data.imageUrl !== undefined &&
        !isAllowedR2AssetUrl(parsed.data.imageUrl)) ||
      (parsed.data.thumbnailUrl !== undefined &&
        !isAllowedR2AssetUrl(parsed.data.thumbnailUrl))
    ) {
      return NextResponse.json(
        {
          error: "INVALID_ASSET_ORIGIN",
          message: "URL khung ảnh và thumbnail phải thuộc Cloudflare R2 của KittyBooth.",
        },
        { status: 400 },
      );
    }

    const [existingFrame] = await db
      .select({
        id: frames.id,
        slots: frames.slots,
        isVerified: frames.isVerified,
      })
      .from(frames)
      .where(eq(frames.id, parsedId.data))
      .limit(1);

    if (!existingFrame) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung ảnh để cập nhật." },
        { status: 404 },
      );
    }

    const effectiveSlots =
      parsed.data.slots !== undefined
        ? normalizeSlotList(parsed.data.slots)
        : existingFrame.slots;
    const effectiveVerified = parsed.data.isVerified ?? existingFrame.isVerified;

    if (effectiveVerified && effectiveSlots.length === 0) {
      return NextResponse.json(
        {
          error: "EMPTY_SLOTS_CANNOT_VERIFY",
          message: "Không thể đánh dấu đã duyệt cho khung ảnh chưa có ô ảnh (slot).",
        },
        { status: 400 },
      );
    }

    if (parsed.data.categoryId !== undefined) {
      const [cat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, parsed.data.categoryId))
        .limit(1);
      if (!cat) {
        return NextResponse.json(
          { error: "CATEGORY_NOT_FOUND", message: "Danh mục đã chọn không tồn tại." },
          { status: 404 },
        );
      }
    }

    const updatePayload: Partial<typeof frames.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.name !== undefined) updatePayload.name = parsed.data.name;
    if (parsed.data.categoryId !== undefined) updatePayload.categoryId = parsed.data.categoryId;
    if (parsed.data.frameShape !== undefined) updatePayload.frameShape = parsed.data.frameShape;
    if (parsed.data.layoutType !== undefined) updatePayload.layoutType = parsed.data.layoutType;
    if (parsed.data.imageUrl !== undefined) updatePayload.imageUrl = parsed.data.imageUrl;
    if (parsed.data.thumbnailUrl !== undefined) updatePayload.thumbnailUrl = parsed.data.thumbnailUrl;
    if (parsed.data.canvasWidth !== undefined) updatePayload.canvasWidth = parsed.data.canvasWidth;
    if (parsed.data.canvasHeight !== undefined) updatePayload.canvasHeight = parsed.data.canvasHeight;
    if (parsed.data.slots !== undefined) updatePayload.slots = effectiveSlots;
    if (parsed.data.isVerified !== undefined) updatePayload.isVerified = parsed.data.isVerified;

    await db.update(frames).set(updatePayload).where(eq(frames.id, parsedId.data));

    const frame = await fetchFrameWithCategory(parsedId.data);
    if (!frame) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung ảnh sau khi cập nhật." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      data: { ...frame, slotCount: frame.slots.length },
    });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/frames/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể lưu thay đổi khung ảnh." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID khung ảnh không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(frames)
      .where(eq(frames.id, parsedId.data))
      .returning({ id: frames.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy khung ảnh để xoá." },
        { status: 404 },
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/frames/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xoá khung ảnh." },
      { status: 500 },
    );
  }
}
