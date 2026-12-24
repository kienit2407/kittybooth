import assert from "node:assert/strict";
import test from "node:test";
import { computeSheetViewport, sheetSnapHeights } from "@/components/ui/sheet-viewport";

test("normal viewport retains compact and expanded dimensions", () => {
  const v = computeSheetViewport(844, 844, 0, false, false);
  assert.deepEqual(sheetSnapHeights(v, .56, .86), [473, 726]);
  assert.equal(v.bottom, 0);
  assert.equal(v.keyboard, false);
});

test("keyboard uses actual available area, including Safari viewport offset", () => {
  const v = computeSheetViewport(844, 500, 32, true, false);
  assert.deepEqual(v, { layoutHeight: 844, visibleHeight: 500, bottom: 312, keyboard: true });
  assert.deepEqual(sheetSnapHeights(v, .56, .86), [375, 492]);
  assert.equal(844 - v.bottom - 492, 40);
});

test("focus loss while keyboard is closing does not move the sheet prematurely", () => {
  assert.equal(computeSheetViewport(844, 500, 0, false, true).keyboard, true);
  assert.equal(computeSheetViewport(844, 844, 0, false, true).keyboard, false);
  assert.equal(computeSheetViewport(844, 500, 0, true, false, 1.7).keyboard, false);
});

test("keyboard that resizes the layout viewport also expands the available sheet", () => {
  assert.deepEqual(computeSheetViewport(500, 500, 0, true, false, 1, 844), {
    layoutHeight: 500, visibleHeight: 500, bottom: 0, keyboard: true,
  });
});
