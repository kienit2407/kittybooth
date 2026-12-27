import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanSelection, EMPTY_STACK_ALBUM, parseStackAlbum, selectBoardIds, toggleBoardPhoto, STACK_BOARD_LIMIT, STACK_IMPORT_PREFIX } from "../stack/stack-album";

const captured = Array.from({ length: 20 }, (_, i) => `gallery-${i}`);
test("automatic board cap, explicit empty, replace without touching original gallery", () => {
  assert.deepEqual(selectBoardIds(EMPTY_STACK_ALBUM, captured), captured.slice(0, STACK_BOARD_LIMIT));
  assert.deepEqual(selectBoardIds({ ...EMPTY_STACK_ALBUM, selectedIds: [] }, captured), []);
  const full = captured.slice(0, 12);
  assert.deepEqual(toggleBoardPhoto(full, captured[15]!), full);
  const chosen = toggleBoardPhoto(toggleBoardPhoto(full, captured[0]!), captured[15]!);
  assert.equal(chosen.length, 12); assert.equal(chosen.at(-1), captured[15]);
  assert.deepEqual(cleanSelection([...chosen, "missing", chosen[0]!], captured), chosen);
  assert.equal(captured.length, 20);
});

test("private imports can be selected, malformed records cannot enter the board", () => {
  const privateId = STACK_IMPORT_PREFIX + "qa";
  const blob = new Blob(["fake"], { type: "image/webp" });
  const album = parseStackAlbum({
    selectedIds: [privateId, privateId, "missing", captured[1]],
    imports: [{ id: privateId, frameName: "Ảnh riêng", filename: "qa.webp", createdAt: 1,
      width: 100, height: 200, imageBlob: blob, thumbnailBlob: blob, frameId: null },
      { id: "invalid", width: -1 }],
  });
  assert.equal(album.imports.length, 1);
  assert.deepEqual(selectBoardIds(album, captured), [privateId, captured[1]]);
});
