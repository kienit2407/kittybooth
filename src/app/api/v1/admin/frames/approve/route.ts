import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { buildAdminFrameConditions } from "@/features/admin/core/frame-query";
import {
  classifySlotApprovals, slotApprovalRequestSchema, type SlotApprovalCandidate,
} from "@/features/admin/core/slot-approval";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { getDb } from "@/lib/db";
import { categories, frames } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

function snapshotFor(rows: SlotApprovalCandidate[]): string {
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = slotApprovalRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_APPROVAL", message: parsed.error.issues[0]?.message ?? "Yêu cầu duyệt khung không hợp lệ." }, { status: 400 });
  }

  const { scope, action, snapshot } = parsed.data;
  const conditions = scope.kind === "row"
    ? [eq(frames.id, scope.id)]
    : buildAdminFrameConditions(scope.filters);
  // Never rely on a paginated list or client-selected eligibility.
  conditions.push(eq(frames.isVerified, false));

  try {
    const db = getDb();
    const rows = await db.select({
      id: frames.id,
      sourceFilename: frames.sourceFilename,
      slots: frames.slots,
      // Preserve the database timestamp's microseconds, unlike a JS Date.
      version: sql<string>`${frames.updatedAt}::text`,
    }).from(frames).innerJoin(categories, eq(frames.categoryId, categories.id)).where(and(...conditions)).orderBy(frames.id);

    const { counts, eligibleRows } = classifySlotApprovals(rows, scope.kind === "row");
    const currentSnapshot = snapshotFor(rows);
    if (action === "preview") {
      return NextResponse.json({ ...counts, snapshot: currentSnapshot });
    }
    if (scope.kind === "filter" && snapshot !== currentSnapshot) {
      return NextResponse.json({ error: "APPROVAL_STALE", message: "Danh sách đã thay đổi. Vui lòng kiểm tra lại số lượng trước khi duyệt." }, { status: 409 });
    }
    if (eligibleRows.length === 0) {
      return NextResponse.json({ ...counts, approved: 0, changedDuring: 0 });
    }

    // Single atomic UPDATE; compare each candidate's actual slots and version
    // so a concurrent edit or approval cannot approve different coordinates.
    // The catalog is small; a JSON recordset also avoids per-row API/SQL calls.
    const expected = JSON.stringify(eligibleRows);
    const changed = await db.update(frames).set({ isVerified: true, isPublished: true, updatedAt: new Date() }).where(and(
      eq(frames.isVerified, false),
      sql`exists (select 1 from jsonb_to_recordset(${expected}::jsonb) as candidate(id int, "sourceFilename" text, slots jsonb, version text)
        where candidate.id = ${frames.id} and candidate."sourceFilename" = ${frames.sourceFilename}
        and candidate.slots = ${frames.slots} and candidate.version = ${frames.updatedAt}::text)`,
    )).returning({ id: frames.id });
    if (changed.length) revalidatePath("/");
    return NextResponse.json({ ...counts, approved: changed.length, changedDuring: counts.eligible - changed.length });
  } catch (err) {
    console.error("[POST /api/v1/admin/frames/approve]", err);
    return NextResponse.json({ error: "DB_ERROR", message: "Không thể duyệt khung. Vui lòng thử lại." }, { status: 500 });
  }
}
