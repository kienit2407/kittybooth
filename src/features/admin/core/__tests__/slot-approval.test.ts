import assert from "node:assert/strict";
import test from "node:test";
import { classifySlotApprovals, hasValidApprovalSlots, slotApprovalRequestSchema } from "../slot-approval";
import { createFrameSchema, updateFrameSchema } from "../schemas";

const slot = { index: 0, x: 0.1, y: 0.1, w: 0.8, h: 0.8, rotation: 0 };
test("valid slot geometry and deliberate clipped rotation; rejects empty, malformed and duplicate indexes", () => {
  assert.equal(hasValidApprovalSlots([slot]), true);
  assert.equal(hasValidApprovalSlots([{ ...slot, rotation: 45 }]), true);
  for (const value of [null, [], {}, [{ ...slot, w: 0 }], [{ ...slot, h: Infinity }], [{ ...slot, x: 0.5 }], [{ ...slot, rotation: 181 }], [slot, slot], [{ ...slot, index: 9 }]]) {
    assert.equal(hasValidApprovalSlots(value), false);
  }
});
test("bulk counts and skips invalid and community rows; explicit single approval allows reviewed contribution", () => {
  const candidate = (id: number, sourceFilename: string, slots: unknown) => ({ id, sourceFilename, slots, version: "test" });
  const rows = [candidate(3, "b.png", [slot]), candidate(1, "community_4.png", [slot]), candidate(2, "empty.png", [])];
  const bulk = classifySlotApprovals(rows);
  assert.deepEqual(bulk.counts, { pending: 3, eligible: 1, skippedInvalid: 1, skippedCommunity: 1 });
  assert.deepEqual(bulk.eligibleRows.map((r) => r.id), [3]);
  assert.equal(classifySlotApprovals([rows[1]!], true).counts.eligible, 1);
});
test("bulk approval requires exact snapshot, row approval doesn't accept an invalid id", () => {
  const scope = { kind: "filter", filters: { is_verified: "all" } };
  assert.equal(slotApprovalRequestSchema.safeParse({ action: "preview", scope }).success, true);
  assert.equal(slotApprovalRequestSchema.safeParse({ action: "approve", scope }).success, false);
  assert.equal(slotApprovalRequestSchema.safeParse({ action: "approve", scope, snapshot: "a".repeat(64) }).success, true);
  assert.equal(slotApprovalRequestSchema.safeParse({ action: "approve", scope: { kind: "row", id: -1 } }).success, false);
});
test("metadata/slot save cannot change review or visibility; new frames cannot be pre-approved", () => {
  const result = updateFrameSchema.parse({ slots: [slot], isVerified: true, isPublished: true });
  assert.deepEqual(result, { slots: [slot] });
  assert.equal(updateFrameSchema.safeParse({ isVerified: true }).success, false);
  assert.equal(createFrameSchema.shape.isVerified.safeParse(true).success, false);
});
