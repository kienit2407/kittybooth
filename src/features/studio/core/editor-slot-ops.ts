import type { SelectedEditorTarget, SlotTransform } from "./editor-types";
import type { StudioShot } from "./studio-types";

export function reconcileSlotAssignments(params: {
  slotCount: number;
  shots: readonly StudioShot[];
  currentAssignments: Readonly<Record<number, string>>;
  currentTransforms: Readonly<Record<number, SlotTransform>>;
  selectedTarget: SelectedEditorTarget;
}): {
  slotAssignments: Record<number, string>;
  slotTransforms: Record<number, SlotTransform>;
  selectedTarget: SelectedEditorTarget;
} {
  const { slotCount, shots, currentAssignments, currentTransforms, selectedTarget } =
    params;
  const validIds = new Set(shots.map((s) => s.id));
  const nextAssignments: Record<number, string> = {};
  const nextTransforms: Record<number, SlotTransform> = {};
  const usedShotIds = new Set<string>();

  for (let i = 0; i < slotCount; i += 1) {
    const currentId = currentAssignments[i];
    if (currentId && validIds.has(currentId)) {
      nextAssignments[i] = currentId;
      usedShotIds.add(currentId);
      if (currentTransforms[i]) {
        nextTransforms[i] = currentTransforms[i]!;
      }
    }
  }

  const unusedShots = shots.filter((s) => !usedShotIds.has(s.id));
  let unusedCursor = 0;

  for (let i = 0; i < slotCount; i += 1) {
    if (nextAssignments[i]) continue;
    const candidate =
      unusedShots[unusedCursor] ?? shots[i % Math.max(1, shots.length)];
    if (candidate) {
      nextAssignments[i] = candidate.id;
      if (unusedShots[unusedCursor]?.id === candidate.id) {
        unusedCursor += 1;
      }
    }
  }

  const nextSelected =
    selectedTarget?.kind === "slot" && selectedTarget.slotIndex >= slotCount
      ? slotCount > 0
        ? { kind: "slot" as const, slotIndex: 0 }
        : null
      : selectedTarget;

  return {
    slotAssignments: nextAssignments,
    slotTransforms: nextTransforms,
    selectedTarget: nextSelected,
  };
}

export function swapSlotRecords(params: {
  slotA: number;
  slotB: number;
  currentAssignments: Readonly<Record<number, string>>;
  currentTransforms: Readonly<Record<number, SlotTransform>>;
}): {
  slotAssignments: Record<number, string>;
  slotTransforms: Record<number, SlotTransform>;
} {
  const { slotA, slotB, currentAssignments, currentTransforms } = params;
  const nextAssignments = { ...currentAssignments };
  const nextTransforms = { ...currentTransforms };
  const shotA = nextAssignments[slotA];
  const shotB = nextAssignments[slotB];
  const trA = nextTransforms[slotA];
  const trB = nextTransforms[slotB];

  if (shotB !== undefined) nextAssignments[slotA] = shotB;
  else delete nextAssignments[slotA];
  if (shotA !== undefined) nextAssignments[slotB] = shotA;
  else delete nextAssignments[slotB];

  if (trB !== undefined) nextTransforms[slotA] = trB;
  else delete nextTransforms[slotA];
  if (trA !== undefined) nextTransforms[slotB] = trA;
  else delete nextTransforms[slotB];

  return { slotAssignments: nextAssignments, slotTransforms: nextTransforms };
}
