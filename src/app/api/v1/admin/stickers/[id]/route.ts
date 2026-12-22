import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import {
  positiveIntIdSchema,
  updateStickerSchema,
} from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { stickers } from "@/lib/db/schema";
import { isAllowedR2AssetUrl } from "@/lib/r2/helpers";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const parsedId = positiveIntIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "INVALID_ID", message: "ID sticker không hợp lệ." },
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

  const parsed = updateStickerSchema.safeParse(body);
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

  if (
    parsed.data.imageUrl !== undefined &&
    !isAllowedR2AssetUrl(parsed.data.imageUrl)
  ) {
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
    const updatePayload: Partial<typeof stickers.$inferInsert> = {};
    if (parsed.data.name !== undefined) updatePayload.name = parsed.data.name;
    if (parsed.data.category !== undefined) updatePayload.category = parsed.data.category;
    if (parsed.data.imageUrl !== undefined) updatePayload.imageUrl = parsed.data.imageUrl;
    if (parsed.data.sortOrder !== undefined) updatePayload.sortOrder = parsed.data.sortOrder;
    if (parsed.data.isActive !== undefined) updatePayload.isActive = parsed.data.isActive;

    const [updated] = await db
      .update(stickers)
      .set(updatePayload)
      .where(eq(stickers.id, parsedId.data))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy sticker." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/stickers/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể cập nhật sticker." },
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
      { error: "INVALID_ID", message: "ID sticker không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(stickers)
      .where(eq(stickers.id, parsedId.data))
      .returning({ id: stickers.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Không tìm thấy sticker để xoá." },
        { status: 404 },
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/v1/admin/stickers/[id]]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể xoá sticker." },
      { status: 500 },
    );
  }
}
