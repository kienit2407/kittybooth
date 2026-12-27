import type { FrameSlot } from "@/lib/frame-slot-schema";
import type { SnapGuide } from "./editor-types";

export const DEFAULT_SNAP_THRESHOLD = 0.025;
export const DEFAULT_SAFE_MARGIN = 0.08;

export interface SnapResult {
  readonly x: number;
  readonly y: number;
  readonly guides: readonly SnapGuide[];
}

export function clampNormalized(value: number, min = 0.04, max = 0.96): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes snapped normalized (0..1) coordinates against canvas center axes
 * and safe margins, returning active SnapGuide descriptors for UI rendering.
 */
export function computeSnapPosition(params: {
  x: number;
  y: number;
  threshold?: number;
  safeMargin?: number;
}): SnapResult {
  const threshold = params.threshold ?? DEFAULT_SNAP_THRESHOLD;
  const margin = params.safeMargin ?? DEFAULT_SAFE_MARGIN;

  let nextX = clampNormalized(params.x);
  let nextY = clampNormalized(params.y);
  const guides: SnapGuide[] = [];

  const xTargets: ReadonlyArray<{ pos: number; kind: SnapGuide["kind"] }> = [
    { pos: 0.5, kind: "center" },
    { pos: margin, kind: "safe-margin" },
    { pos: 1 - margin, kind: "safe-margin" },
  ];

  const yTargets: ReadonlyArray<{ pos: number; kind: SnapGuide["kind"] }> = [
    { pos: 0.5, kind: "center" },
    { pos: margin, kind: "safe-margin" },
    { pos: 1 - margin, kind: "safe-margin" },
  ];

  for (const target of xTargets) {
    if (Math.abs(nextX - target.pos) <= threshold) {
      nextX = target.pos;
      guides.push({ axis: "x", position: target.pos, kind: target.kind });
      break;
    }
  }

  for (const target of yTargets) {
    if (Math.abs(nextY - target.pos) <= threshold) {
      nextY = target.pos;
      guides.push({ axis: "y", position: target.pos, kind: target.kind });
      break;
    }
  }

  return { x: nextX, y: nextY, guides };
}

export interface TrashZoneRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export function isPointInTrashZone(params: {
  clientX: number;
  clientY: number;
  trashRect: TrashZoneRect | null;
  paddingPx?: number;
}): boolean {
  const { clientX, clientY, trashRect, paddingPx = 12 } = params;
  if (!trashRect) return false;
  return (
    clientX >= trashRect.left - paddingPx &&
    clientX <= trashRect.right + paddingPx &&
    clientY >= trashRect.top - paddingPx &&
    clientY <= trashRect.bottom + paddingPx
  );
}

/**
 * Inverse-rotates a normalized pointer position around each slot's center
 * to accurately hit-test tilted frame slots.
 */
export function hitTestSlotNormalized(params: {
  normX: number;
  normY: number;
  slots: readonly FrameSlot[];
  canvasWidth: number;
  canvasHeight: number;
}): number | null {
  const { normX, normY, slots, canvasWidth, canvasHeight } = params;
  const px = normX * canvasWidth;
  const py = normY * canvasHeight;

  for (let i = slots.length - 1; i >= 0; i -= 1) {
    const slot = slots[i];
    if (!slot) continue;

    const cx = (slot.x + slot.w / 2) * canvasWidth;
    const cy = (slot.y + slot.h / 2) * canvasHeight;
    const halfW = (slot.w * canvasWidth) / 2;
    const halfH = (slot.h * canvasHeight) / 2;

    const rad = (-slot.rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const dx = px - cx;
    const dy = py - cy;
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (Math.abs(localX) <= halfW && Math.abs(localY) <= halfH) {
      return i;
    }
  }

  return null;
}

/**
 * Converts a screen-space normalized drag delta into the local rotated
 * coordinate axes of a tilted slot so panning feels direct under the finger.
 */
export function convertDeltaToSlotPan(params: {
  dxPx: number;
  dyPx: number;
  slotWidthPx: number;
  slotHeightPx: number;
  slotRotationDeg: number;
  sensitivity?: number;
}): { dPanX: number; dPanY: number } {
  const {
    dxPx,
    dyPx,
    slotWidthPx,
    slotHeightPx,
    slotRotationDeg,
    sensitivity = 2.2,
  } = params;

  const rad = (-slotRotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const localDx = dxPx * cos - dyPx * sin;
  const localDy = dxPx * sin + dyPx * cos;

  const safeW = Math.max(1, slotWidthPx);
  const safeH = Math.max(1, slotHeightPx);

  return {
    dPanX: (localDx / safeW) * sensitivity,
    dPanY: (localDy / safeH) * sensitivity,
  };
}
