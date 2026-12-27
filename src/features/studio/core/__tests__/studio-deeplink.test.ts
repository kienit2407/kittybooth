import assert from "node:assert/strict";
import test from "node:test";
import {
  buildStudioDeepLinkKey,
  EMPTY_STUDIO_DEEP_LINK,
  hasStudioDeepLink,
  IDOL_CATEGORY_SLUG,
  parseStudioSearchParams,
  parseStudioUrlSearchParams,
  resolveStudioDeepLink,
} from "../studio-deeplink";

test("parseStudioSearchParams parses all 4 Landing deep-links cleanly", () => {
  const strip1x4 = parseStudioSearchParams({ layout: "1x4" });
  assert.deepEqual(strip1x4, { frameId: null, layout: "1x4", mode: null });
  assert.equal(hasStudioDeepLink(strip1x4), true);

  const grid2x2 = parseStudioSearchParams({ layout: "2x2" });
  assert.deepEqual(grid2x2, { frameId: null, layout: "2x2", mode: null });

  const idol = parseStudioSearchParams({ mode: "idol" });
  assert.deepEqual(idol, { frameId: null, layout: null, mode: "idol" });

  const mix = parseStudioSearchParams({ mode: "mix" });
  assert.deepEqual(mix, { frameId: null, layout: null, mode: "mix" });
});

test("resolveStudioDeepLink maps 4 Landing presets to exact Studio initial states", () => {
  const resolved1x4 = resolveStudioDeepLink(
    parseStudioSearchParams({ layout: "1x4" }),
  );
  assert.equal(resolved1x4.layoutPreset, "1x4");
  assert.equal(resolved1x4.flowMode, "shoot-first");
  assert.equal(resolved1x4.catalogLayoutPreset, "1x4");
  assert.equal(resolved1x4.catalogCategory, "all");
  assert.equal(resolved1x4.shootExtra, false);
  assert.equal(resolved1x4.poseGuide, "off");

  const resolved2x2 = resolveStudioDeepLink(
    parseStudioSearchParams({ layout: "2x2" }),
  );
  assert.equal(resolved2x2.layoutPreset, "2x2");
  assert.equal(resolved2x2.flowMode, "shoot-first");
  assert.equal(resolved2x2.catalogLayoutPreset, "2x2");
  assert.equal(resolved2x2.shootExtra, false);

  const resolvedIdol = resolveStudioDeepLink(
    parseStudioSearchParams({ mode: "idol" }),
  );
  assert.equal(resolvedIdol.flowMode, "frame-first");
  assert.equal(resolvedIdol.poseGuide, "idol");
  assert.equal(resolvedIdol.ghostOverlayEnabled, true);
  assert.equal(resolvedIdol.catalogCategory, IDOL_CATEGORY_SLUG);
  assert.equal(resolvedIdol.autoSelectFirstCategoryFrame, true);

  const resolvedMix = resolveStudioDeepLink(
    parseStudioSearchParams({ mode: "mix" }),
  );
  assert.equal(resolvedMix.flowMode, "shoot-first");
  assert.equal(resolvedMix.shootExtra, true);
  assert.equal(resolvedMix.layoutPreset, "1x4");
  assert.equal(resolvedMix.autoSelectFirstCategoryFrame, false);
});

test("parseStudioSearchParams trims, normalizes case, and handles array values", () => {
  const parsed = parseStudioSearchParams({
    frameId: [" 247 ", "999"],
    layout: " 2X2 ",
    mode: [" IDOL "],
  });
  assert.deepEqual(parsed, { frameId: 247, layout: "2x2", mode: "idol" });

  const resolved = resolveStudioDeepLink(parsed);
  assert.equal(resolved.flowMode, "frame-first");
  assert.equal(resolved.poseGuide, "idol");
  assert.equal(resolved.autoSelectFirstCategoryFrame, false);
  assert.equal(buildStudioDeepLinkKey(parsed), "247|2x2|idol");
});

test("parseStudioSearchParams falls back safely on invalid or empty inputs", () => {
  assert.deepEqual(parseStudioSearchParams(undefined), EMPTY_STUDIO_DEEP_LINK);
  assert.deepEqual(parseStudioSearchParams({}), EMPTY_STUDIO_DEEP_LINK);
  assert.equal(hasStudioDeepLink(EMPTY_STUDIO_DEEP_LINK), false);

  const invalid = parseStudioSearchParams({
    frameId: "-5",
    layout: "9x9",
    mode: "pro-secret",
  });
  assert.deepEqual(invalid, EMPTY_STUDIO_DEEP_LINK);

  const overflowId = parseStudioSearchParams({
    frameId: "99999999999999",
    layout: "",
    mode: "   ",
  });
  assert.deepEqual(overflowId, EMPTY_STUDIO_DEEP_LINK);

  const resolvedDefault = resolveStudioDeepLink(invalid);
  assert.equal(resolvedDefault.layoutPreset, "1x4");
  assert.equal(resolvedDefault.flowMode, "shoot-first");
  assert.equal(resolvedDefault.catalogCategory, "all");
  assert.equal(resolvedDefault.catalogLayoutPreset, "all");
  assert.equal(resolvedDefault.shootExtra, false);
  assert.equal(resolvedDefault.poseGuide, "off");
});


test("URL search adapter preserves SSR parser semantics, including duplicates", () => {
  assert.deepEqual(
    parseStudioUrlSearchParams(new URLSearchParams("frameId=247&frameId=999&layout=2X2&mode=+IDOL+&irrelevant=1")),
    parseStudioSearchParams({ frameId: ["247", "999"], layout: "2X2", mode: " IDOL " }),
  );
  assert.deepEqual(
    parseStudioUrlSearchParams(new URLSearchParams("frameId=&frameId=247&layout=9x9&mode=pro")),
    EMPTY_STUDIO_DEEP_LINK,
  );
  assert.deepEqual(parseStudioUrlSearchParams(null), EMPTY_STUDIO_DEEP_LINK);
});
