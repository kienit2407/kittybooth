import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { boothPrint } from "../booth-layout";
import { CAPTURE_LAYOUT_PRESETS } from "../studio-types";

for (const preset of CAPTURE_LAYOUT_PRESETS) {
  test("Paper matches camera slots " + preset.id, async () => {
    const frame = boothPrint(preset.id);
    const { data, info } = await sharp("public" + frame.imageUrl).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.width, frame.canvasWidth);
    assert.equal(info.height, frame.canvasHeight);
    assert.equal(frame.slots.length, preset.baseShotCount);
    for (const slot of frame.slots) {
      const x = Math.round(slot.x * info.width);
      const y = Math.round(slot.y * info.height);
      const alpha = (dx: number, dy: number) => data[((y + dy) * info.width + x + dx) * info.channels + 3];
      assert.equal(alpha(0, 0), 0);
      assert.equal(alpha(-1, 0), 255);
      assert.equal(alpha(0, -1), 255);
      assert.equal(alpha(Math.round(slot.w * info.width), 0), 255);
      assert.equal(alpha(0, Math.round(slot.h * info.height)), 255);
      assert.ok(Math.abs(slot.w * info.width / (slot.h * info.height) - preset.aspectRatio) < 1e-6);
    }
  });
}
