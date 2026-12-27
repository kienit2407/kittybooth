import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryVideoDuration, memoryScene, memoryPageTransition, toggleMemoryPhoto, MEMORY_VIDEO_LIMIT, MEMORY_INTRO_MS, MEMORY_OUTRO_MS } from "../stack/memory-video-timeline";

test("duration adapts to 1–30 photos only", () => {
  assert.equal(memoryVideoDuration(0), 0);
  assert.equal(memoryVideoDuration(1), 8000);
  assert.equal(memoryVideoDuration(3), 11400);
  assert.equal(memoryVideoDuration(5), 14800);
  assert.equal(memoryVideoDuration(30), 57300);
  assert.equal(memoryVideoDuration(31), 0);
});
test("selection preserves order, toggles and enforces 30 maximum", () => {
  let ids: string[] = [];
  for (let i = 0; i < 31; i++) ids = toggleMemoryPhoto(ids, String(i));
  assert.equal(ids.length, MEMORY_VIDEO_LIMIT);
  assert.deepEqual(ids.slice(0, 3), ["0", "1", "2"]);
  ids = toggleMemoryPhoto(ids, "1"); ids = toggleMemoryPhoto(ids, "1");
  assert.equal(ids.at(-1), "1");
});
test("timeline includes each selected photo exactly in chosen order", () => {
  for (const count of [1, 3, 5, 30]) {
    const duration = memoryVideoDuration(count);
    const slot = (duration - MEMORY_INTRO_MS - MEMORY_OUTRO_MS) / count;
    assert.equal(memoryScene(0, count).kind, "intro");
    for (let i = 0; i < count; i++) {
      const scene = memoryScene(MEMORY_INTRO_MS + (i + .5) * slot, count);
      assert.equal(scene.kind, "photo"); if (scene.kind === "photo") assert.equal(scene.index, i);
    }
    assert.equal(memoryScene(duration, count).kind, "outro");
  }
});

test("page transitions overlap the preceding scene without skipping any photo", () => {
  for (const count of [1, 3, 30]) {
    const duration = memoryVideoDuration(count);
    const slot = (duration - MEMORY_INTRO_MS - MEMORY_OUTRO_MS) / count;
    assert.equal(memoryPageTransition(0, count), null);
    for (let index = 0; index <= count; index++) {
      const start = MEMORY_INTRO_MS + index * slot;
      const transition = memoryPageTransition(start + 150, count);
      assert.ok(transition);
      assert.ok(Math.abs(transition.progress - .5) < .001);
      const previous = memoryScene(transition.previousTime, count);
      if (index === 0) assert.equal(previous.kind, "intro");
      else {
        assert.equal(previous.kind, "photo");
        if (previous.kind === "photo") assert.equal(previous.index, index - 1);
      }
      assert.equal(memoryPageTransition(start + 310, count), null);
    }
  }
});
