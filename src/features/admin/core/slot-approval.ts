import { z } from "zod";
import { frameSlotSchema } from "@/lib/frame-slot-schema";
import { isCommunityFrame } from "@/lib/frame-publication";
import { adminFramesQuerySchema, positiveIntIdSchema } from "./schemas";

const approvalFilterSchema = adminFramesQuerySchema.omit({ page: true, limit: true });
export type SlotApprovalFilter = z.infer<typeof approvalFilterSchema>;
export type SlotApprovalScope =
  | { kind: "row"; id: number }
  | { kind: "filter"; filters: SlotApprovalFilter };

export const slotApprovalRequestSchema = z.object({
  action: z.enum(["preview", "approve"]),
  scope: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("row"), id: positiveIntIdSchema }),
    z.object({ kind: z.literal("filter"), filters: approvalFilterSchema }),
  ]),
  snapshot: z.string().regex(/^[a-f0-9]{64}$/).optional(),
}).superRefine((input, ctx) => {
  if (input.action === "approve" && input.scope.kind === "filter" && !input.snapshot) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["snapshot"], message: "Cần xác nhận danh sách trước khi duyệt tất cả." });
  }
});

export interface SlotApprovalCandidate {
  id: number;
  sourceFilename: string;
  slots: unknown;
  version: string;
}

export interface SlotApprovalCounts {
  pending: number;
  eligible: number;
  skippedInvalid: number;
  skippedCommunity: number;
}

export interface SlotApprovalPreview extends SlotApprovalCounts {
  snapshot: string;
}

export interface SlotApprovalResult extends SlotApprovalCounts {
  approved: number;
  changedDuring: number;
}

const slotsSchema = z.array(frameSlotSchema).min(1).max(16);
// Normalized editor rectangles allow a tiny rounding tolerance at the edge.
// Rotation is validated by frameSlotSchema; the intended rotated bleed may
// extend outside the canvas, as in the existing Slot Editor.
export function hasValidApprovalSlots(slots: unknown): boolean {
  const result = slotsSchema.safeParse(slots);
  if (!result.success) return false;
  const indexes = new Set<number>();
  return result.data.every((slot) => {
    if (indexes.has(slot.index) || slot.index >= result.data.length) return false;
    indexes.add(slot.index);
    return slot.x + slot.w <= 1.00001 && slot.y + slot.h <= 1.00001;
  });
}

export function getSlotApprovalIssue(frame: Pick<SlotApprovalCandidate, "sourceFilename" | "slots">): "community" | "invalid" | null {
  // Community drafts are intentionally hidden until a visual Slot Editor review.
  // Quick approval must not publish them as a side effect.
  if (isCommunityFrame(frame.sourceFilename)) return "community";
  return hasValidApprovalSlots(frame.slots) ? null : "invalid";
}

export function classifySlotApprovals(rows: readonly SlotApprovalCandidate[], allowExplicitCommunity = false) {
  const eligibleRows: SlotApprovalCandidate[] = [];
  let skippedInvalid = 0;
  let skippedCommunity = 0;
  for (const row of rows) {
    const issue = allowExplicitCommunity ? (hasValidApprovalSlots(row.slots) ? null : "invalid") : getSlotApprovalIssue(row);
    if (issue === "community") skippedCommunity++;
    else if (issue === "invalid") skippedInvalid++;
    else eligibleRows.push(row);
  }
  eligibleRows.sort((a, b) => a.id - b.id);
  return {
    counts: { pending: rows.length, eligible: eligibleRows.length, skippedInvalid, skippedCommunity },
    eligibleRows,
  };
}
