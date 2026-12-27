import assert from "node:assert/strict";
import test from "node:test";
import { createEditorEntryLoader } from "../editor-entry-loader";
import { frameSlotSchema } from "@/lib/frame-slot-schema";

test("editor import starts only on request, coalesces, and exposes ready module", async () => {
  let imports = 0;
  let resolve!: (value: string) => void;
  const imported = new Promise<string>((done) => { resolve = done; });
  const loader = createEditorEntryLoader(() => {
    imports++;
    return imported;
  });
  assert.equal(imports, 0);
  assert.equal(loader.peek(), null);
  const preloaded = loader.load();
  assert.strictEqual(loader.load(), preloaded);
  assert.equal(imports, 1);
  resolve("editor");
  assert.equal(await preloaded, "editor");
  assert.equal(loader.peek(), "editor");
  assert.strictEqual(loader.load(), preloaded);
  assert.equal(imports, 1);
});

test("speculative failure clears the shared promise for a later real entry", async () => {
  let imports = 0;
  const loader = createEditorEntryLoader(async () => {
    if (++imports === 1) throw new Error("offline");
    return "editor";
  });
  await assert.rejects(loader.load(), /offline/);
  assert.equal(loader.peek(), null);
  assert.equal(await loader.load(), "editor");
  assert.equal(loader.peek(), "editor");
  assert.equal(imports, 2);
});

test("client-safe slot schema keeps geometry constraints and default rotation", () => {
  const slot = { index: 0, x: 0.2, y: 0.3, w: 0.4, h: 0.2 };
  assert.deepEqual(frameSlotSchema.parse(slot), { ...slot, rotation: 0 });
  for (const invalid of [
    { ...slot, index: -1 },
    { ...slot, x: -0.01 },
    { ...slot, y: 1.01 },
    { ...slot, w: 0 },
    { ...slot, h: 1.01 },
    { ...slot, rotation: 181 },
  ]) assert.equal(frameSlotSchema.safeParse(invalid).success, false);
});
