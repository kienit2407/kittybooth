import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPoseR2Key,
  derivePoseTitleFromFilename,
  detectPoseImageFormat,
  FALLBACK_POSE_CATALOG,
  isPoseCategory,
  normalizePoseCategory,
  POSE_MAX_UPLOAD_BYTES,
  resolveStudioPoses,
  validatePoseUploadFile,
  type StudioPoseItem,
} from "../pose-catalog";

test("isPoseCategory and normalizePoseCategory validate the 4 allowed categories", () => {
  assert.equal(isPoseCategory("solo"), true);
  assert.equal(isPoseCategory("couple"), true);
  assert.equal(isPoseCategory("group"), true);
  assert.equal(isPoseCategory("idol"), true);
  assert.equal(isPoseCategory("all"), false);
  assert.equal(isPoseCategory("invalid"), false);

  assert.equal(normalizePoseCategory("  IDOL "), "idol");
  assert.equal(normalizePoseCategory("Couple"), "couple");
  assert.equal(normalizePoseCategory("unknown", "group"), "group");
  assert.equal(normalizePoseCategory(null), "solo");
});

test("derivePoseTitleFromFilename cleans filename separators and extension", () => {
  assert.equal(
    derivePoseTitleFromFilename("cute_couple-heart_pose.webp"),
    "Cute couple heart pose",
  );
  assert.equal(derivePoseTitleFromFilename("folder/my-idol_01.JPG"), "My idol 01");
  assert.equal(derivePoseTitleFromFilename(".png"), "Dáng chụp mẫu");
});

test("validatePoseUploadFile accepts JPG/PNG/WebP within limit and rejects invalid files", () => {
  assert.deepEqual(
    validatePoseUploadFile({ name: "a.jpg", type: "image/jpeg", size: 2048 }),
    { ok: true, mime: "image/jpeg" },
  );
  assert.deepEqual(
    validatePoseUploadFile({ name: "b.png", type: "image/png", size: 4096 }),
    { ok: true, mime: "image/png" },
  );
  assert.deepEqual(
    validatePoseUploadFile({ name: "c.webp", type: "image/webp", size: 4096 }),
    { ok: true, mime: "image/webp" },
  );

  const svgCheck = validatePoseUploadFile({
    name: "x.svg",
    type: "image/svg+xml",
    size: 512,
  });
  assert.equal(svgCheck.ok, false);

  const emptyCheck = validatePoseUploadFile({
    name: "empty.png",
    type: "image/png",
    size: 0,
  });
  assert.equal(emptyCheck.ok, false);

  const oversizedCheck = validatePoseUploadFile({
    name: "big.jpg",
    type: "image/jpeg",
    size: POSE_MAX_UPLOAD_BYTES + 1,
  });
  assert.equal(oversizedCheck.ok, false);
});

test("detectPoseImageFormat verifies JPEG, PNG, and WebP magic bytes and builds safe R2 keys", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const spoof = new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0x20, 0, 0, 0, 0, 0, 0, 0]);

  assert.deepEqual(detectPoseImageFormat(jpeg), { mime: "image/jpeg", ext: "jpg" });
  assert.deepEqual(detectPoseImageFormat(png), { mime: "image/png", ext: "png" });
  assert.deepEqual(detectPoseImageFormat(webp), { mime: "image/webp", ext: "webp" });
  assert.equal(detectPoseImageFormat(spoof), null);

  assert.equal(
    buildPoseR2Key("Dáng Idol Cực Xinh!.webp", "webp", "abc123"),
    "poses/abc123-dang-idol-cuc-xinh.webp",
  );
});

test("resolveStudioPoses prioritizes remote DB poses and falls back to bundled hero-strip samples", () => {
  // Empty / offline fallback
  const fbAll = resolveStudioPoses([], "all");
  assert.equal(fbAll.source, "fallback");
  assert.equal(fbAll.items.length, 4);
  assert.equal(fbAll.items[0]?.imageUrl, "/hero-strip-1.webp");
  assert.equal(FALLBACK_POSE_CATALOG[3]?.imageUrl, "/hero-strip-4.webp");

  const fbIdol = resolveStudioPoses(null, "idol");
  assert.equal(fbIdol.source, "fallback");
  assert.equal(fbIdol.items.length, 1);
  assert.equal(fbIdol.items[0]?.category, "idol");

  const fbOff = resolveStudioPoses([], "off");
  assert.equal(fbOff.items.length, 0);

  // Remote DB poses override fallback 100%
  const remote: StudioPoseItem[] = [
    { id: "10", title: "Solo R2", category: "solo", imageUrl: "https://cdn.example/poses/1.webp", sortOrder: 0 },
    { id: "11", title: "Idol R2", category: "idol", imageUrl: "https://cdn.example/poses/2.webp", sortOrder: 1 },
  ];
  const remoteAll = resolveStudioPoses(remote, "all");
  assert.equal(remoteAll.source, "remote");
  assert.equal(remoteAll.items.length, 2);

  const remoteIdol = resolveStudioPoses(remote, "idol");
  assert.equal(remoteIdol.source, "remote");
  assert.equal(remoteIdol.items.length, 1);
  assert.equal(remoteIdol.items[0]?.id, "11");

  // Category with no matches in remote gracefully falls back to all remote items
  const remoteGroup = resolveStudioPoses(remote, "group");
  assert.equal(remoteGroup.source, "remote");
  assert.equal(remoteGroup.items.length, 2);
});
