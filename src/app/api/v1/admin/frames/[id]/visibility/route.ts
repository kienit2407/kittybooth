import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { positiveIntIdSchema } from "@/features/admin/core/schemas";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";
const requestSchema = z.object({ isPublished: z.boolean() }).strict();

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const id = positiveIntIdSchema.safeParse((await params).id);
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!id.success || !body.success) {
    return NextResponse.json({ error: "INVALID_VISIBILITY", message: "Yêu cầu thay đổi hiển thị không hợp lệ." }, { status: 400 });
  }
  try {
    const db = getDb();
    const [changed] = await db.update(frames).set({ isPublished: body.data.isPublished, updatedAt: new Date() }).where(and(
      eq(frames.id, id.data), eq(frames.isVerified, true), eq(frames.isPublished, !body.data.isPublished),
    )).returning({ id: frames.id, isPublished: frames.isPublished });
    if (changed) {
      revalidatePath("/");
      return NextResponse.json({ data: changed });
    }
    const [frame] = await db.select({ id: frames.id, isVerified: frames.isVerified, isPublished: frames.isPublished }).from(frames).where(eq(frames.id,id.data)).limit(1);
    if (!frame) return NextResponse.json({ error: "NOT_FOUND", message: "Không tìm thấy khung ảnh." }, { status: 404 });
    if (!frame.isVerified) return NextResponse.json({ error: "NOT_APPROVED", message: "Khung cần được duyệt trước khi thay đổi hiển thị." }, { status: 409 });
    return NextResponse.json({ data: { id: frame.id, isPublished: frame.isPublished } });
  } catch (err) {
    console.error("[PATCH /api/v1/admin/frames/[id]/visibility]",err);
    return NextResponse.json({ error: "DB_ERROR", message: "Không thể cập nhật hiển thị khung ảnh." }, { status: 500 });
  }
}
