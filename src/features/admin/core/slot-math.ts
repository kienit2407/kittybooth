import type { FrameSlot } from "@/lib/frame-slot-schema";

export const BLEED_FACTOR = 1.025;
export const MIN_SLOT_SIZE = 0.02;

export interface KonvaCenteredRect {
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotation: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeDegrees(deg: number): number {
  let wrapped = ((deg + 180) % 360 + 360) % 360 - 180;
  if (wrapped === -180) wrapped = 180;
  return Number(wrapped.toFixed(2));
}

export function normalizedToKonvaRect(
  slot: FrameSlot,
  stageWidth: number,
  stageHeight: number,
): KonvaCenteredRect {
  const width = Math.max(4, slot.w * stageWidth);
  const height = Math.max(4, slot.h * stageHeight);
  const cx = (slot.x + slot.w / 2) * stageWidth;
  const cy = (slot.y + slot.h / 2) * stageHeight;

  return {
    cx,
    cy,
    width,
    height,
    rotation: slot.rotation,
  };
}

export function konvaRectToNormalized(
  rect: KonvaCenteredRect,
  stageWidth: number,
  stageHeight: number,
  index: number,
): FrameSlot {
  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);

  const w = clamp(rect.width / safeW, MIN_SLOT_SIZE, 1);
  const h = clamp(rect.height / safeH, MIN_SLOT_SIZE, 1);
  const rawX = rect.cx / safeW - w / 2;
  const rawY = rect.cy / safeH - h / 2;

  return {
    index,
    x: Number(clamp(rawX, 0, Math.max(0, 1 - w)).toFixed(5)),
    y: Number(clamp(rawY, 0, Math.max(0, 1 - h)).toFixed(5)),
    w: Number(w.toFixed(5)),
    h: Number(h.toFixed(5)),
    rotation: normalizeDegrees(rect.rotation),
  };
}

export function computeBleedRect(
  slot: FrameSlot,
  stageWidth: number,
  stageHeight: number,
  bleed = BLEED_FACTOR,
): KonvaCenteredRect {
  const base = normalizedToKonvaRect(slot, stageWidth, stageHeight);
  return {
    ...base,
    width: base.width * bleed,
    height: base.height * bleed,
  };
}

export function reindexSlots(slots: FrameSlot[]): FrameSlot[] {
  return slots.map((slot, index) => ({ ...slot, index }));
}

export function reorderSlots(
  slots: FrameSlot[],
  fromIndex: number,
  toIndex: number,
): FrameSlot[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= slots.length ||
    toIndex >= slots.length ||
    fromIndex === toIndex
  ) {
    return slots;
  }

  const next = [...slots];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return slots;
  next.splice(toIndex, 0, moved);
  return reindexSlots(next);
}

export function createDefaultSlot(existingCount: number): FrameSlot {
  const offset = (existingCount % 4) * 0.04;
  return {
    index: existingCount,
    x: Number(clamp(0.14 + offset, 0.04, 0.55).toFixed(4)),
    y: Number(clamp(0.12 + offset, 0.04, 0.65).toFixed(4)),
    w: 0.42,
    h: 0.24,
    rotation: 0,
  };
}

export function updateSlotField(
  slot: FrameSlot,
  field: "x" | "y" | "w" | "h" | "rotation",
  rawValue: number,
): FrameSlot {
  if (!Number.isFinite(rawValue)) return slot;

  if (field === "rotation") {
    return { ...slot, rotation: normalizeDegrees(rawValue) };
  }

  if (field === "w") {
    const w = Number(clamp(rawValue, MIN_SLOT_SIZE, 1).toFixed(5));
    const x = Number(clamp(slot.x, 0, Math.max(0, 1 - w)).toFixed(5));
    return { ...slot, x, w };
  }

  if (field === "h") {
    const h = Number(clamp(rawValue, MIN_SLOT_SIZE, 1).toFixed(5));
    const y = Number(clamp(slot.y, 0, Math.max(0, 1 - h)).toFixed(5));
    return { ...slot, y, h };
  }

  if (field === "x") {
    const x = Number(clamp(rawValue, 0, Math.max(0, 1 - slot.w)).toFixed(5));
    return { ...slot, x };
  }

  const y = Number(clamp(rawValue, 0, Math.max(0, 1 - slot.h)).toFixed(5));
  return { ...slot, y };
}
