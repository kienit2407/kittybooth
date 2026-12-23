import { desc, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { frameSubmissions } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim();

  try {
    const db = getDb();
    const rows =
      status === "pending" || status === "approved" || status === "rejected"
        ? await db
            .select()
            .from(frameSubmissions)
            .where(eq(frameSubmissions.status, status))
            .orderBy(desc(frameSubmissions.createdAt))
        : await db
            .select()
            .from(frameSubmissions)
            .orderBy(desc(frameSubmissions.createdAt));

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("[GET /api/v1/admin/submissions]", err);
    return NextResponse.json(
      { error: "DB_ERROR", message: "Không thể tải danh sách khung đóng góp." },
      { status: 500 },
    );
  }
}
