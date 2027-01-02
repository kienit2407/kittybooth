import assert from "node:assert/strict";
import test from "node:test";
import {
  detectAccessoryAssetFormat,
  slugifyVietnamese,
} from "@/features/admin/core/face-ar-schemas";
import { buildTrianglesFromConnections } from "../face-3d-helpers";
import {
  cloneFaceArConfig,
  countActiveAccessories,
  EMPTY_FACE_AR_CONFIG,
  faceArConfigSignature,
  hasActiveFaceAr,
  normalizeAccessoryTransform,
  normalizeFaceWarpParams,
} from "../face-ar-types";
import { packFaceWarpUniforms } from "../face-warp-shaders";

test("normalizes and clamps warp params safely", () => {
  const out = normalizeFaceWarpParams({
    mouthScale: 4.5,
    eyeScale: -2.2,
    waveAmp: -0.5,
    fisheye: Number.NaN,
  });
  assert.equal(out.mouthScale, 1);
  assert.equal(out.eyeScale, -1);
  assert.equal(out.waveAmp, 0);
  assert.equal(out.fisheye, 0);
});

test("tracks active state, counts 4 parallel zones, and generates stable signatures", () => {
  assert.equal(hasActiveFaceAr(EMPTY_FACE_AR_CONFIG), false);
  assert.equal(faceArConfigSignature(EMPTY_FACE_AR_CONFIG), "none");

  const cfg = cloneFaceArConfig({
    effectSlug: "big-mouth",
    effectIntensity: 80,
    accessories: {
      head_top: "head-cap-piercing",
      eyes: "glasses-square-black",
      neck_mouth: "neck-winter-scarf-red",
      cheeks_nose: "face-douyin-blush",
    },
  });
  assert.equal(hasActiveFaceAr(cfg), true);
  assert.equal(countActiveAccessories(cfg.accessories), 4);
  assert.ok(faceArConfigSignature(cfg).includes("big-mouth@80"));
  assert.ok(faceArConfigSignature(cfg).includes("neck_mouth:neck-winter-scarf-red"));
});

test("packs shader uniforms for up to 4 faces and stays inactive when intensity is 0", () => {
  const face = {
    landmarks: [],
    matrix: null,
    anchors: {
      leftEye: [0.4, 0.4] as const,
      rightEye: [0.6, 0.4] as const,
      nose: [0.5, 0.52] as const,
      mouth: [0.5, 0.65] as const,
      faceCenter: [0.5, 0.5] as const,
      faceRadiusX: 0.16,
      faceRadiusY: 0.2,
    },
  };
  const params = normalizeFaceWarpParams({ mouthScale: 0.9, fisheye: 0.5 });
  const inactive = packFaceWarpUniforms(params, 0, [face]);
  assert.equal(inactive.active, false);

  const active = packFaceWarpUniforms(params, 80, [face, face]);
  assert.equal(active.active, true);
  assert.equal(active.faceCount, 2);
  assert.ok(Math.abs(active.warpA[0]! - 0.72) < 0.01);
  assert.ok(Math.abs(active.warpB[2]! - 0.4) < 0.01);
});

test("extracts triangles from tesselation connections and validates GLB/PNG headers", () => {
  const tris = buildTrianglesFromConnections([
    { start: 0, end: 1 },
    { start: 1, end: 2 },
    { start: 2, end: 0 },
  ]);
  assert.deepEqual(tris, [0, 1, 2]);

  const glbBytes = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0, 12, 0, 0, 0]);
  assert.equal(detectAccessoryAssetFormat(glbBytes, "hat.glb")?.ext, "glb");

  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(detectAccessoryAssetFormat(pngBytes, "blush.png")?.ext, "png");

  assert.equal(slugifyVietnamese("Khăn len Đỏ sọc đen"), "khan-len-do-soc-den");
  assert.deepEqual(normalizeAccessoryTransform({ scale: 99, offsetY: -99 }), {
    scale: 3,
    offsetX: 0,
    offsetY: -15,
    offsetZ: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
  });
});
