import type { StudioFrame } from "./studio-types";

/** A 4-photo tall strip fits a 2×6-inch cell without cropping. */
export function isFourPhotoStrip(frame: StudioFrame | null): boolean {
  return Boolean(
    frame && frame.slotCount === 4 && frame.canvasWidth > 0 &&
    frame.canvasHeight > 0 && frame.canvasWidth / frame.canvasHeight <= 0.5,
  );
}
