import assert from "node:assert/strict";
import test from "node:test";
import {
  computeSlotDrawGeometry,
  renderCompositeCanvas,
  SLOT_BLEED_FACTOR,
} from "../canvas-renderer";
import { reconcileSlotAssignments, swapSlotRecords } from "../editor-slot-ops";
import {
  buildCanvasFilterString,
  clampFilterIntensity,
  COLOR_FILTER_PRESETS,
  getFilterTintOverlay,
} from "../color-filters";
import {
  clampSlotTransform,
  createDefaultDateStamp,
  DEFAULT_BASIC_BG,
  EDITOR_FONT_OPTIONS,
  formatDateStamp,
  isBasicFrameCategory,
} from "../editor-types";
import {
  computeSnapPosition,
  convertDeltaToSlotPan,
  hitTestSlotNormalized,
  isPointInTrashZone,
} from "../snap-math";
import type { StudioFrame } from "../studio-types";

const SAMPLE_TILTED_FRAME: StudioFrame = {
  id: 101,
  name: "Tilted Idol Test",
  sourceFilename: "tilted-idol.png",
  frameShape: "custom",
  layoutType: "standard",
  imageUrl: "https://example.r2.dev/frames/raw/tilted-idol.png",
  thumbnailUrl: "https://example.r2.dev/frames/thumbs/tilted-idol.webp",
  canvasWidth: 1000,
  canvasHeight: 1500,
  slots: [
    { index: 0, x: 0.1, y: 0.1, w: 0.4, h: 0.2, rotation: 0 },
    { index: 1, x: 0.5, y: 0.4, w: 0.4, h: 0.2, rotation: 90 },
  ],
  slotCount: 2,
  isPro: false,
  isVerified: true,
  category: { id: 11, name: "Frame Basic", slug: "basic" },
};

test("computeSlotDrawGeometry applies 2.5% bleed, object-fit cover, zoom, and bounded pan", () => {
  const slot = SAMPLE_TILTED_FRAME.slots[0]!;
  // Canvas 1000x1500 => raw slot 400x300, bleed 1.025 => clip 410x307.5
  const base = computeSlotDrawGeometry({
    slot,
    canvasWidth: 1000,
    canvasHeight: 1500,
    imageWidth: 1600,
    imageHeight: 900,
  });

  assert.equal(SLOT_BLEED_FACTOR, 1.025);
  assert.ok(Math.abs(base.cx - 300) < 0.001);
  assert.ok(Math.abs(base.cy - 300) < 0.001);
  assert.equal(base.rotationRad, 0);
  assert.ok(Math.abs(base.clipW - 410) < 0.001);
  assert.ok(Math.abs(base.clipH - 307.5) < 0.001);
  // Cover scale must match height (307.5 / 900 = 0.34167), making width > clipW
  assert.ok(base.drawW > base.clipW);
  assert.ok(Math.abs(base.drawH - base.clipH) < 0.01);

  const zoomedPanned = computeSlotDrawGeometry({
    slot,
    canvasWidth: 1000,
    canvasHeight: 1500,
    imageWidth: 1600,
    imageHeight: 900,
    transform: { panX: 1, panY: -1, zoom: 2, rotation: 0 },
  });
  assert.ok(Math.abs(zoomedPanned.drawW - base.drawW * 2) < 0.01);
  // At panX = +1, left edge of drawn photo sits flush with left edge of clip (-clipW/2)
  assert.ok(Math.abs(zoomedPanned.drawX - -zoomedPanned.clipW / 2) < 0.01);
  // At panY = -1, bottom edge sits flush with bottom edge of clip (+clipH/2)
  assert.ok(
    Math.abs(zoomedPanned.drawY + zoomedPanned.drawH - zoomedPanned.clipH / 2) <
      0.01,
  );
});

test("color-filters exposes 14 presets and scales CSS filter + tint smoothly 0..100%", () => {
  assert.equal(COLOR_FILTER_PRESETS.length, 14);
  assert.equal(clampFilterIntensity(-10), 0);
  assert.equal(clampFilterIntensity(125), 100);
  assert.equal(clampFilterIntensity(Number.NaN), 0);

  assert.equal(buildCanvasFilterString("original", 100), "none");
  assert.equal(buildCanvasFilterString("pastel-peach", 0), "none");

  const half = buildCanvasFilterString("classic-bw", 50);
  assert.match(half, /grayscale\(0\.500\)/);
  const full = buildCanvasFilterString("classic-bw", 100);
  assert.match(full, /grayscale\(1\.000\)/);

  assert.equal(getFilterTintOverlay("pastel-peach", 0), null);
  const tintHalf = getFilterTintOverlay("pastel-peach", 50);
  const tintFull = getFilterTintOverlay("pastel-peach", 100);
  assert.ok(tintHalf && tintFull);
  assert.ok(tintFull.alpha > tintHalf.alpha);

  // All 14 filter labels must be Vietnamese (no legacy English labels)
  const labels = COLOR_FILTER_PRESETS.map((p) => p.label);
  for (const forbidden of [
    "Pastel Peach",
    "Milk Tea",
    "Fuji Film",
    "Vintage 90s",
    "Cool Tone",
    "Rosy Glow",
    "Creamy Latte",
    "Classic B&W",
  ]) {
    assert.ok(!labels.includes(forbidden), `Filter label must be Vietnamese, found ${forbidden}`);
  }
  assert.ok(labels.includes("Nguyên bản"));
  assert.ok(labels.includes("Sữa đào"));
  assert.ok(labels.includes("Phim Seoul"));
  assert.ok(labels.includes("Đen trắng"));
});

test("snap-math snaps to center axes and safe margins, and detects trash zone", () => {
  const centerSnap = computeSnapPosition({ x: 0.512, y: 0.488 });
  assert.equal(centerSnap.x, 0.5);
  assert.equal(centerSnap.y, 0.5);
  assert.equal(centerSnap.guides.length, 2);
  assert.equal(centerSnap.guides[0]?.kind, "center");

  const marginSnap = computeSnapPosition({ x: 0.09, y: 0.3 });
  assert.equal(marginSnap.x, 0.08);
  assert.equal(marginSnap.y, 0.3);
  assert.equal(marginSnap.guides.length, 1);
  assert.equal(marginSnap.guides[0]?.kind, "safe-margin");

  const freeMove = computeSnapPosition({ x: 0.33, y: 0.67 });
  assert.equal(freeMove.guides.length, 0);

  const trashRect = { left: 100, right: 260, top: 700, bottom: 760 };
  assert.equal(
    isPointInTrashZone({ clientX: 180, clientY: 730, trashRect }),
    true,
  );
  assert.equal(
    isPointInTrashZone({ clientX: 180, clientY: 500, trashRect }),
    false,
  );
});

test("hitTestSlotNormalized and convertDeltaToSlotPan account for tilted slot rotation", () => {
  // Slot 1 is centered at (0.7, 0.5) on 1000x1500 => (700, 750), w=400, h=300, rotated 90 deg
  // After 90 deg rotation, visual half-width is 150px (0.15) and half-height is 200px (0.1333)
  const hitInsideRotatedHeight = hitTestSlotNormalized({
    normX: 0.7,
    normY: 0.62, // 180px below center -> inside rotated half-height (200px), outside unrotated (150px)
    slots: SAMPLE_TILTED_FRAME.slots,
    canvasWidth: 1000,
    canvasHeight: 1500,
  });
  assert.equal(hitInsideRotatedHeight, 1);

  const hitOutsideRotatedWidth = hitTestSlotNormalized({
    normX: 0.88, // 180px right of center -> outside rotated half-width (150px)
    normY: 0.5,
    slots: SAMPLE_TILTED_FRAME.slots,
    canvasWidth: 1000,
    canvasHeight: 1500,
  });
  assert.equal(hitOutsideRotatedWidth, null);

  // Dragging right (+100px, 0) on a 90deg clockwise rotated slot maps to negative local Y
  const pan = convertDeltaToSlotPan({
    dxPx: 100,
    dyPx: 0,
    slotWidthPx: 200,
    slotHeightPx: 200,
    slotRotationDeg: 90,
    sensitivity: 1,
  });
  assert.ok(Math.abs(pan.dPanX) < 0.001);
  assert.ok(Math.abs(pan.dPanY - -0.5) < 0.001);
});

test("editor-types helpers validate Basic category, Date Stamp DD.MM.YYYY, 20 Vietnamese fonts, and clamps", () => {
  assert.equal(isBasicFrameCategory(SAMPLE_TILTED_FRAME), true);
  assert.equal(isBasicFrameCategory(null), false);
  assert.equal(formatDateStamp(new Date(2026, 0, 5)), "05.01.2026");
  const defaultStamp = createDefaultDateStamp(new Date(2026, 11, 23));
  assert.equal(defaultStamp.backdrop, "pill");
  assert.equal(defaultStamp.customX, null);
  assert.equal(defaultStamp.customY, null);
  assert.equal(EDITOR_FONT_OPTIONS.length, 32);
  assert.deepEqual(clampSlotTransform({ panX: 5, panY: -5, zoom: 10, rotation: 90 }), {
    panX: 1,
    panY: -1,
    zoom: 2.6,
    rotation: 45,
  });
});

test("renderCompositeCanvas executes strict 3-Pass order (Basic BG -> Clipped Slots -> Frame PNG -> Decorations)", () => {
  const ops: string[] = [];
  const fakeCtx = {
    filter: "none",
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    lineWidth: 1,
    lineJoin: "miter",
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    clearRect: () => ops.push("clear"),
    fillRect: () => ops.push("fillRect"),
    strokeRect: () => ops.push("strokeRect"),
    save: () => ops.push("save"),
    restore: () => ops.push("restore"),
    translate: () => ops.push("translate"),
    rotate: () => ops.push("rotate"),
    beginPath: () => ops.push("beginPath"),
    rect: () => ops.push("rect"),
    clip: () => ops.push("clip"),
    setLineDash: () => {},
    measureText: (t: string) => ({ width: t.length * 10 }),
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    closePath: () => {},
    fill: () => ops.push("fill"),
    stroke: () => ops.push("stroke"),
    strokeText: (text: string) => ops.push(`strokeText:${text}`),
    fillText: (text: string) => ops.push(`text:${text}`),
    drawImage: (src: unknown) => ops.push(`draw:${String(src)}`),
  } as unknown as CanvasRenderingContext2D;

  renderCompositeCanvas(fakeCtx, {
    width: 500,
    height: 750,
    frame: SAMPLE_TILTED_FRAME,
    frameImage: "FRAME_PNG" as unknown as CanvasImageSource,
    slotAssignments: { 0: "shot-1" },
    slotTransforms: {},
    shotImagesById: new Map([
      [
        "shot-1",
        {
          source: "SHOT_1" as unknown as CanvasImageSource,
          width: 800,
          height: 600,
        },
      ],
    ]),
    basicBg: { ...DEFAULT_BASIC_BG, enabled: true, color: "#FFE3E8" },
    filterId: "pastel-peach",
    filterIntensity: 80,
    dateStamp: {
      enabled: true,
      corner: "bottom-right",
      color: "#FF8A3D",
      dateText: "22.12.2026",
    },
    textLayers: [
      {
        id: "t1",
        text: "Yêu thương",
        fontId: "be-vietnam-pro",
        color: "#352824",
        bgColor: "#FFF6D6",
        x: 0.5,
        y: 0.5,
        scale: 1,
        rotation: 0,
        zIndex: 2,
      },
    ],
    stickerLayers: [
      {
        id: "s1",
        stickerId: 1,
        name: "Mèo",
        imageUrl: "https://example.r2.dev/stickers/cat.svg",
        x: 0.5,
        y: 0.2,
        scale: 1,
        rotation: 0,
        zIndex: 1,
      },
    ],
    stickerImagesByUrl: new Map([
      [
        "https://example.r2.dev/stickers/cat.svg",
        { naturalWidth: 160, naturalHeight: 80, toString: () => "STICKER_CAT" } as unknown as CanvasImageSource,
      ],
    ]),
  });

  const idxShot = ops.indexOf("draw:SHOT_1");
  const idxFrame = ops.indexOf("draw:FRAME_PNG");
  const idxDate = ops.indexOf("text:22.12.2026");
  const idxSticker = ops.indexOf("draw:STICKER_CAT");
  const idxText = ops.indexOf("text:Yêu thương");

  assert.ok(idxShot > 0, "Shot must be drawn in Pass 1");
  assert.ok(idxFrame > idxShot, "Transparent PNG frame must draw AFTER slots (Pass 2)");
  assert.ok(idxSticker > idxFrame, "Sticker (zIndex 1) draws AFTER frame (Pass 3)");
  assert.ok(idxText > idxSticker, "Text (zIndex 2) draws AFTER sticker (zIndex 1)");
  assert.ok(idxDate > idxText, "Date stamp must draw on topmost layer AFTER frame and decorations");
});

test("reconcileSlotAssignments preserves existing picks and swapSlotRecords exchanges assignments & transforms", () => {
  const shots = [
    { id: "s1", slotIndex: 0 },
    { id: "s2", slotIndex: 1 },
    { id: "s3", slotIndex: 2 },
  ] as unknown as import("../studio-types").StudioShot[];

  const synced = reconcileSlotAssignments({
    slotCount: 2,
    shots,
    currentAssignments: { 0: "s3" },
    currentTransforms: { 0: { panX: 0.2, panY: 0, zoom: 1.5, rotation: 0 } },
    selectedTarget: { kind: "slot", slotIndex: 3 },
  });

  assert.equal(synced.slotAssignments[0], "s3");
  assert.equal(synced.slotAssignments[1], "s1");
  assert.deepEqual(synced.selectedTarget, { kind: "slot", slotIndex: 0 });

  const swapped = swapSlotRecords({
    slotA: 0,
    slotB: 1,
    currentAssignments: synced.slotAssignments,
    currentTransforms: synced.slotTransforms,
  });
  assert.equal(swapped.slotAssignments[0], "s1");
  assert.equal(swapped.slotAssignments[1], "s3");
  assert.equal(swapped.slotTransforms[1]?.zoom, 1.5);

  // Removing shot s3 must drop its stale transform when slot 1 gets reassigned
  const afterDelete = reconcileSlotAssignments({
    slotCount: 2,
    shots: shots.slice(0, 2),
    currentAssignments: swapped.slotAssignments,
    currentTransforms: swapped.slotTransforms,
    selectedTarget: { kind: "slot", slotIndex: 1 },
  });
  assert.equal(afterDelete.slotAssignments[1], "s2");
  assert.equal(afterDelete.slotTransforms[1], undefined);

  // Moving from 2 shots to a 4-slot frame must leave missing slots empty (never auto-duplicate)
  const largerFrame = reconcileSlotAssignments({
    slotCount: 4,
    shots: shots.slice(0, 2),
    currentAssignments: { 0: "s1", 1: "s2" },
    currentTransforms: {},
    selectedTarget: null,
  });
  assert.equal(largerFrame.slotAssignments[0], "s1");
  assert.equal(largerFrame.slotAssignments[1], "s2");
  assert.equal(largerFrame.slotAssignments[2], undefined);
  assert.equal(largerFrame.slotAssignments[3], undefined);
});
