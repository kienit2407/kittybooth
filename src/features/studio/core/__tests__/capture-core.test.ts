import assert from "node:assert/strict";
import test from "node:test";
import { normalizeBeautyUniforms } from "../beauty-shaders";
import { mapCameraError, stopMediaStream } from "../camera-stream";
import { selectBestVideoFormat } from "../media-recorder";
import {
  clampBeautyValue,
  computeFillLightColor,
  computeTargetShotCount,
  formatKittyBoothFilename,
  formatShootExtraSummary,
  FILL_LIGHT_PRESETS,
  stripFrameCategoryPrefix,
  type StudioFrame,
} from "../studio-types";
import { validateUploadPhotoFile } from "../upload-photo";

const MOCK_FRAME: StudioFrame = {
  id: 42,
  name: "Idol Winter 5-slot",
  sourceFilename: "idol-winter.png",
  frameShape: "custom",
  layoutType: "custom_5",
  imageUrl: "https://example.r2.dev/frames/raw/idol-winter.png",
  thumbnailUrl: "https://example.r2.dev/frames/thumbs/idol-winter.webp",
  canvasWidth: 1200,
  canvasHeight: 1800,
  slots: [
    { index: 0, x: 0.1, y: 0.1, w: 0.35, h: 0.2, rotation: 0 },
    { index: 1, x: 0.55, y: 0.1, w: 0.35, h: 0.2, rotation: -4 },
    { index: 2, x: 0.1, y: 0.4, w: 0.35, h: 0.2, rotation: 3 },
    { index: 3, x: 0.55, y: 0.4, w: 0.35, h: 0.2, rotation: 0 },
    { index: 4, x: 0.25, y: 0.7, w: 0.5, h: 0.2, rotation: 0 },
  ],
  slotCount: 5,
  isPro: false,
  isVerified: true,
  category: { id: 2, name: "Idol", slug: "idol" },
};

test("computeTargetShotCount handles Flow A presets, Shoot Extra, and Flow B frame slots", () => {
  assert.equal(
    computeTargetShotCount({
      flowMode: "shoot-first",
      layoutPreset: "1x4",
      shootExtra: false,
      activeFrame: MOCK_FRAME,
    }),
    4,
  );
  assert.equal(
    computeTargetShotCount({
      flowMode: "shoot-first",
      layoutPreset: "1x4",
      shootExtra: true,
      activeFrame: null,
    }),
    6,
  );
  assert.equal(
    computeTargetShotCount({
      flowMode: "shoot-first",
      layoutPreset: "2x3",
      shootExtra: true,
      activeFrame: null,
    }),
    8,
  );
  assert.equal(
    computeTargetShotCount({
      flowMode: "frame-first",
      layoutPreset: "1x4",
      shootExtra: false,
      activeFrame: MOCK_FRAME,
    }),
    5,
  );
  assert.equal(
    computeTargetShotCount({
      flowMode: "frame-first",
      layoutPreset: "1x4",
      shootExtra: true,
      activeFrame: MOCK_FRAME,
    }),
    7,
  );
  assert.equal(formatShootExtraSummary(4), "Chụp 6 tấm → chọn 4 tấm đẹp nhất");
  assert.equal(formatShootExtraSummary(6), "Chụp 8 tấm → chọn 6 tấm đẹp nhất");
  assert.equal(stripFrameCategoryPrefix("Frame Chụp Cùng Idol"), "Chụp Cùng Idol");
  assert.equal(stripFrameCategoryPrefix("Basic"), "Basic");
});

test("formatKittyBoothFilename follows KittyBooth_YYYYMMDD_HHmmss.ext standard", () => {
  const sampleDate = new Date(2026, 11, 22, 9, 5, 7);
  assert.equal(
    formatKittyBoothFilename("png", sampleDate),
    "KittyBooth_20261222_090507.png",
  );
  assert.equal(
    formatKittyBoothFilename("mp4", sampleDate),
    "KittyBooth_20261222_090507.mp4",
  );
  assert.equal(
    formatKittyBoothFilename("webm", sampleDate),
    "KittyBooth_20261222_090507.webm",
  );
});

test("clampBeautyValue and normalizeBeautyUniforms clamp boundaries cleanly", () => {
  assert.equal(clampBeautyValue(-20), 0);
  assert.equal(clampBeautyValue(150), 100);
  assert.equal(clampBeautyValue(Number.NaN), 0);
  assert.equal(clampBeautyValue(42.6), 43);

  const uniforms = normalizeBeautyUniforms({
    smooth: 50,
    brighten: 120,
    rosy: -5,
  });
  assert.deepEqual(uniforms, { smooth: 0.5, brighten: 1, rosy: 0 });
});

test("computeFillLightColor interpolates warm, white, cool and intensity", () => {
  assert.deepEqual(FILL_LIGHT_PRESETS.map(({ label, warmth }) => [label, warmth]), [
    ["Ánh ấm", 0], ["Trắng sáng", 50], ["Ánh lạnh", 100],
  ]);
  assert.equal(computeFillLightColor(0, 100), "rgb(255, 217, 160)");
  assert.equal(computeFillLightColor(25, 100), "rgb(255, 236, 208)");
  assert.equal(computeFillLightColor(50, 100), "rgb(255, 255, 255)");
  assert.equal(computeFillLightColor(75, 100), "rgb(235, 244, 255)");
  assert.equal(computeFillLightColor(100, 100), "rgb(214, 232, 255)");
  assert.equal(computeFillLightColor(50, 50), "rgb(107, 107, 107)");
  assert.equal(computeFillLightColor(100, 50), "rgb(90, 97, 107)");
  assert.equal(computeFillLightColor(-20, 0), "rgb(107, 91, 67)");
  assert.equal(computeFillLightColor(120, 120), "rgb(214, 232, 255)");
});

test("mapCameraError classifies permission, missing device, busy device, and unsupported errors", () => {
  assert.equal(
    mapCameraError(new DOMException("Denied", "NotAllowedError")).code,
    "permission-denied",
  );
  assert.equal(
    mapCameraError(new DOMException("Missing", "NotFoundError")).code,
    "not-found",
  );
  assert.equal(
    mapCameraError(new DOMException("Busy", "NotReadableError")).code,
    "in-use",
  );
  assert.equal(
    mapCameraError(new DOMException("No HTTPS", "NotSupportedError")).code,
    "unsupported",
  );
  assert.equal(mapCameraError(new Error("Other")).code, "unknown");
});

test("stopMediaStream stops every track on a stream safely", () => {
  let stopped = 0;
  const fakeStream = {
    getTracks: () => [
      { stop: () => { stopped += 1; } },
      { stop: () => { stopped += 1; } },
    ],
  } as unknown as MediaStream;

  stopMediaStream(fakeStream);
  assert.equal(stopped, 2);
});

test("selectBestVideoFormat prefers native video/mp4 and falls back cleanly to real webm", () => {
  const mp4 = selectBestVideoFormat((mime) => mime === "video/mp4");
  assert.deepEqual(mp4, { mimeType: "video/mp4", extension: "mp4" });

  const webm = selectBestVideoFormat((mime) => mime === "video/webm;codecs=vp9");
  assert.deepEqual(webm, {
    mimeType: "video/webm;codecs=vp9",
    extension: "webm",
  });

  const none = selectBestVideoFormat(() => false);
  assert.equal(none, null);
});

test("validateUploadPhotoFile accepts valid images and rejects non-images or >20MB files", () => {
  const okFile = new File(["abc"], "pose.jpg", { type: "image/jpeg" });
  assert.equal(validateUploadPhotoFile(okFile), null);

  const badType = new File(["abc"], "doc.pdf", { type: "application/pdf" });
  assert.ok(validateUploadPhotoFile(badType));

  const tooBig = {
    type: "image/png",
    size: 21 * 1024 * 1024,
  } as File;
  assert.ok(validateUploadPhotoFile(tooBig));
});
