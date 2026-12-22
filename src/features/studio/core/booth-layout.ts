import { CAPTURE_LAYOUT_PRESETS, type CaptureLayoutPresetId, type StudioFrame } from "./studio-types";

// The built-in paper and camera guides use the same slot geometry.
// Negative IDs are local to this browser and never used for catalog requests.
export const boothPrints: readonly StudioFrame[] = CAPTURE_LAYOUT_PRESETS.map((preset, n) => {
  const columns = preset.id === "1x4" ? 1 : 2;
  const width = columns === 1 ? 800 : 600;
  const height = width / preset.aspectRatio;
  const gap = 24;
  const edge = 40;
  const canvasWidth = columns * (width + gap) - gap + edge * 2;
  const canvasHeight = preset.baseShotCount / columns * (height + gap) - gap + edge + 120;
  const imageUrl = "/paper-" + preset.id + ".png";
  return {
    id: -(n + 1), name: "KittyBooth " + preset.id.replace("x", "×"),
    canvasWidth, canvasHeight, imageUrl, thumbnailUrl: imageUrl, sourceFilename: imageUrl.slice(1),
    frameShape: "square", layoutType: preset.id, isPro: false, isVerified: true,
    slotCount: preset.baseShotCount, category: { id: -1, slug: "basic", name: "KittyBooth" },
    slots: Array.from({ length: preset.baseShotCount }, (_, index) => ({
      index, rotation: 0,
      x: (edge + index % columns * (width + gap)) / canvasWidth,
      y: (edge + Math.floor(index / columns) * (height + gap)) / canvasHeight,
      w: width / canvasWidth, h: height / canvasHeight,
    })),
  };
});

export function boothPrint(preset: CaptureLayoutPresetId) {
  return boothPrints.find(f => f.layoutType === preset)!;
}
