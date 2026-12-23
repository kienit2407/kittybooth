import assert from "node:assert/strict";
import test from "node:test";
import {
  checkTempExportRateLimit,
  extractClientIp,
  getTrackedRateLimitSizeForTests,
  readFileWithByteLimit,
  resetTempExportRateLimitForTests,
  TEMP_EXPORT_MAX_BYTES,
  validateTempPngBuffer,
} from "@/lib/exports/temp-export-guard";
import { validateProxyAssetUrl } from "@/lib/r2/proxy-guard";
import {
  canPrintEditorSession,
  computeHdDimensions,
  HD_EXPORT_MAX_SIDE,
  isPngMagicBytes,
} from "../export-engine";
import {
  classifyGalleryError,
  createCaptureId,
  sortCapturesNewestFirst,
} from "../gallery-db";
import { buildKittyQrSvgDataUrl } from "../qr-svg";
import {
  computeStoryStripRect,
  STORY_HEIGHT,
  STORY_WIDTH,
} from "../story-renderer";
import {
  isDraftExpired,
  serializeDraftShots,
  STUDIO_DRAFT_TTL_MS,
} from "../studio-draft-db";
import { formatKittyBoothFilename, toStoryFilename } from "../studio-types";

test("computeHdDimensions scales 2x while preserving aspect ratio and capping at 3200px", () => {
  const small = computeHdDimensions(600, 1200, 2, HD_EXPORT_MAX_SIDE);
  assert.equal(small.width, 1200);
  assert.equal(small.height, 2400);

  const tall = computeHdDimensions(880, 2650, 2, HD_EXPORT_MAX_SIDE);
  assert.equal(tall.height, 3200);
  assert.ok(Math.abs(tall.width / tall.height - 880 / 2650) < 0.002);

  const degenerate = computeHdDimensions(Number.NaN, -50, Number.NaN, Number.POSITIVE_INFINITY);
  assert.equal(degenerate.width, 1);
  assert.equal(degenerate.height, 1);
});

test("computeStoryStripRect centers vertical, square, and wide strips with safe footer room", () => {
  for (const [w, h] of [
    [880, 2650],
    [1200, 1200],
    [1800, 1200],
  ] as const) {
    const rect = computeStoryStripRect(w, h, STORY_WIDTH, STORY_HEIGHT);
    assert.ok(rect.x >= Math.round(STORY_WIDTH * 0.1) - 1);
    assert.ok(rect.x + rect.width <= STORY_WIDTH - Math.round(STORY_WIDTH * 0.1) + 1);
    assert.ok(rect.y >= Math.round(STORY_HEIGHT * 0.068) - 1);
    assert.ok(rect.y + rect.height <= STORY_HEIGHT - Math.round(STORY_HEIGHT * 0.118) + 1);
    assert.ok(Math.abs(rect.x - (STORY_WIDTH - rect.width) / 2) <= 1);
  }
});

test("isPngMagicBytes and validateTempPngBuffer reject spoofed, empty, and oversized files", () => {
  const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  assert.equal(isPngMagicBytes(validPng), true);

  const ok = validateTempPngBuffer({ mimeType: "image/png", bytes: validPng });
  assert.equal(ok.ok, true);

  const wrongMime = validateTempPngBuffer({ mimeType: "image/jpeg", bytes: validPng });
  assert.equal(wrongMime.ok, false);
  if (!wrongMime.ok) assert.equal(wrongMime.status, 415);

  const empty = validateTempPngBuffer({ mimeType: "image/png", bytes: new Uint8Array(0) });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.status, 400);

  const spoofedJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  assert.equal(isPngMagicBytes(spoofedJpeg), false);
  const spoofRes = validateTempPngBuffer({ mimeType: "image/png", bytes: spoofedJpeg });
  assert.equal(spoofRes.ok, false);
  if (!spoofRes.ok) assert.equal(spoofRes.status, 400);

  const tooBig = new Uint8Array(TEMP_EXPORT_MAX_BYTES + 1);
  tooBig.set(validPng, 0);
  const bigRes = validateTempPngBuffer({ mimeType: "image/png", bytes: tooBig });
  assert.equal(bigRes.ok, false);
  if (!bigRes.ok) assert.equal(bigRes.status, 413);
});

test("readFileWithByteLimit aborts early when stream exceeds byte limit", async () => {
  const smallBlob = new Blob([new Uint8Array([1, 2, 3, 4])]);
  const ok = await readFileWithByteLimit(smallBlob, 4);
  assert.equal(ok.ok, true);
  if (ok.ok) assert.deepEqual(Array.from(ok.bytes), [1, 2, 3, 4]);

  const overBlob = new Blob([new Uint8Array(10)]);
  const rejected = await readFileWithByteLimit(overBlob, 4);
  assert.equal(rejected.ok, false);
});

test("checkTempExportRateLimit enforces per-IP window, bounds map size, and prefers trusted edge headers", () => {
  resetTempExportRateLimitForTests();
  const base = 1_700_000_000_000;

  assert.equal(
    checkTempExportRateLimit("203.0.113.10", base, { maxRequests: 2, windowMs: 60_000 }).allowed,
    true,
  );
  assert.equal(
    checkTempExportRateLimit("203.0.113.10", base + 1000, { maxRequests: 2, windowMs: 60_000 })
      .allowed,
    true,
  );

  const blocked = checkTempExportRateLimit("203.0.113.10", base + 2000, {
    maxRequests: 2,
    windowMs: 60_000,
  });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 58);

  assert.equal(
    checkTempExportRateLimit("203.0.113.10", base + 61_000, { maxRequests: 2, windowMs: 60_000 })
      .allowed,
    true,
  );

  // Hard cap eviction prevents unbounded RAM growth under spoofed IP floods
  resetTempExportRateLimitForTests();
  for (let i = 0; i < 20; i += 1) {
    checkTempExportRateLimit(`198.51.100.${i}`, base, { maxTrackedIps: 5 });
  }
  assert.equal(getTrackedRateLimitSizeForTests(), 5);

  // Edge headers take precedence; X-Forwarded-For uses rightmost hop
  assert.equal(
    extractClientIp(
      new Headers({
        "x-forwarded-for": "1.2.3.4, 198.51.100.7",
        "x-vercel-forwarded-for": "203.0.113.99",
      }),
    ),
    "203.0.113.99",
  );
  assert.equal(
    extractClientIp(new Headers({ "x-forwarded-for": "spoofed-client, 198.51.100.7" })),
    "198.51.100.7",
  );
});

test("buildKittyQrSvgDataUrl produces a valid SVG data URL for temp R2 links", () => {
  const dataUrl = buildKittyQrSvgDataUrl(
    "https://pub-example.r2.dev/temp/550e8400-e29b-41d4-a716-446655440000.png",
  );
  assert.ok(dataUrl.startsWith("data:image/svg+xml;charset=utf-8,"));
  const decoded = decodeURIComponent(dataUrl.slice("data:image/svg+xml;charset=utf-8,".length));
  assert.ok(decoded.includes("<svg"));
  assert.ok(decoded.includes('fill="#352824"'));
  assert.ok(decoded.includes('fill="#FFFEFA"'));
});

test("gallery-db pure helpers sort newest first, classify storage errors, and format filenames", () => {
  const sorted = sortCapturesNewestFirst([
    { id: "a", createdAt: 100 },
    { id: "c", createdAt: 300 },
    { id: "b", createdAt: 200 },
  ]);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ["c", "b", "a"],
  );

  const quotaErr = new Error("Storage quota exceeded");
  quotaErr.name = "QuotaExceededError";
  assert.equal(classifyGalleryError(quotaErr).code, "quota-exceeded");

  const secErr = new Error("Blocked in private browsing");
  secErr.name = "SecurityError";
  assert.equal(classifyGalleryError(secErr).code, "blocked");

  assert.notEqual(createCaptureId(), createCaptureId());

  const date = new Date(2026, 11, 22, 18, 5, 9);
  assert.equal(formatKittyBoothFilename("png", date), "KittyBooth_20261222_180509.png");
  assert.equal(formatKittyBoothFilename("mp4", date), "KittyBooth_20261222_180509.mp4");
  assert.equal(formatKittyBoothFilename("webm", date), "KittyBooth_20261222_180509.webm");

  assert.equal(
    toStoryFilename("KittyBooth_20261222_180509.png"),
    "KittyBooth_20261222_180509_story.png",
  );
  assert.equal(
    toStoryFilename("KittyBooth_20261222_180509_story.png"),
    "KittyBooth_20261222_180509_story.png",
  );
  assert.equal(toStoryFilename("custom"), "custom_story.png");
});

test("studio-draft-db pure helpers check TTL expiry and strip ephemeral objectUrls", () => {
  const now = 1_750_000_000_000;
  assert.equal(isDraftExpired(now - 1000, now), false);
  assert.equal(isDraftExpired(now - STUDIO_DRAFT_TTL_MS - 1, now), true);
  assert.equal(isDraftExpired(Number.NaN, now), true);

  const blob = new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" });
  const serialized = serializeDraftShots([
    {
      id: "shot-1",
      slotIndex: 0,
      source: "upload",
      blob,
      objectUrl: "blob:ephemeral",
      width: 480,
      height: 360,
      mirrored: false,
      createdAt: now,
    },
  ]);
  assert.equal(serialized.length, 1);
  assert.equal(serialized[0]?.id, "shot-1");
  assert.equal("objectUrl" in (serialized[0] as unknown as Record<string, unknown>), false);
});

test("validateProxyAssetUrl allows only KittyBooth R2 catalog prefixes and blocks SSRF", () => {
  const origin = "https://pub-example.r2.dev";
  assert.equal(
    validateProxyAssetUrl(`${origin}/frames/raw/abc.png`, origin).ok,
    true,
  );
  assert.equal(
    validateProxyAssetUrl(`${origin}/stickers/cat.svg`, origin).ok,
    true,
  );
  assert.equal(
    validateProxyAssetUrl(`${origin}/poses/solo-1.webp`, origin).ok,
    true,
  );
  assert.equal(
    validateProxyAssetUrl(`${origin}/temp/secret.png`, origin).ok,
    false,
  );
  assert.equal(
    validateProxyAssetUrl("https://evil.example/frames/raw/abc.png", origin).ok,
    false,
  );
  assert.equal(
    validateProxyAssetUrl(`${origin}/frames/../temp/secret.png`, origin).ok,
    false,
  );
  assert.equal(validateProxyAssetUrl(null, origin).ok, false);
});

test("canPrintEditorSession strictly requires both a loaded frame and at least one assigned shot", () => {
  const fakeFrame = { id: 1 } as never;
  const fakeImg = {} as HTMLImageElement;
  const shots = [{ id: "shot-1" }];
  const assignments = { 0: "shot-1" };

  assert.equal(
    canPrintEditorSession({
      activeFrame: fakeFrame,
      frameImage: fakeImg,
      frameLoading: false,
      frameCorsError: false,
      shots,
      slotAssignments: assignments,
    }),
    true,
  );
  // No frame
  assert.equal(
    canPrintEditorSession({
      activeFrame: null,
      frameImage: fakeImg,
      frameLoading: false,
      frameCorsError: false,
      shots,
      slotAssignments: assignments,
    }),
    false,
  );
  // Frame error or loading
  assert.equal(
    canPrintEditorSession({
      activeFrame: fakeFrame,
      frameImage: fakeImg,
      frameLoading: true,
      frameCorsError: false,
      shots,
      slotAssignments: assignments,
    }),
    false,
  );
  assert.equal(
    canPrintEditorSession({
      activeFrame: fakeFrame,
      frameImage: fakeImg,
      frameLoading: false,
      frameCorsError: true,
      shots,
      slotAssignments: assignments,
    }),
    false,
  );
  // No shots
  assert.equal(
    canPrintEditorSession({
      activeFrame: fakeFrame,
      frameImage: fakeImg,
      frameLoading: false,
      frameCorsError: false,
      shots: [],
      slotAssignments: {},
    }),
    false,
  );
  // Shots exist, none assigned
  assert.equal(
    canPrintEditorSession({
      activeFrame: fakeFrame,
      frameImage: fakeImg,
      frameLoading: false,
      frameCorsError: false,
      shots,
      slotAssignments: { 0: "deleted-shot" },
    }),
    false,
  );
});
