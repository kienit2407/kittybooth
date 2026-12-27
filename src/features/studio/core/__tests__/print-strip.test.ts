import assert from "node:assert/strict";
import { test } from "node:test";
import { isFourPhotoStrip } from "../print-strip";
import { boothPrint } from "../booth-layout";

test("print choice is limited to a tall four-photo strip", () => {
  const strip = boothPrint("1x4");
  assert.equal(isFourPhotoStrip(strip), true);
  assert.equal(isFourPhotoStrip(boothPrint("2x2")), false);
  assert.equal(isFourPhotoStrip(boothPrint("2x3")), false);
  assert.equal(isFourPhotoStrip({ ...strip, slotCount: 3 }), false);
  assert.equal(isFourPhotoStrip({ ...strip, canvasHeight: 0 }), false);
  assert.equal(isFourPhotoStrip(null), false);
});
