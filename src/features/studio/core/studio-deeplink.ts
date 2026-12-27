import { z } from "zod";
import type {
  CaptureFlowMode,
  CaptureLayoutPresetId,
  FrameLayoutFilterPreset,
  PoseGuideMode,
} from "./studio-types";

export const IDOL_CATEGORY_SLUG = "chup-cung-idol" as const;

export type StudioEntryMode = "idol" | "mix";

export interface StudioDeepLinkParams {
  readonly frameId: number | null;
  readonly layout: CaptureLayoutPresetId | null;
  readonly mode: StudioEntryMode | null;
}

export const EMPTY_STUDIO_DEEP_LINK: StudioDeepLinkParams = {
  frameId: null,
  layout: null,
  mode: null,
};

export type RawStudioSearchParams = Readonly<
  Record<string, string | readonly string[] | undefined>
>;

export interface StudioResolvedDeepLink {
  readonly frameId: number | null;
  readonly layoutPreset: CaptureLayoutPresetId;
  readonly flowMode: CaptureFlowMode;
  readonly shootExtra: boolean;
  readonly poseGuide: PoseGuideMode;
  readonly ghostOverlayEnabled: boolean;
  readonly catalogCategory: string;
  readonly catalogLayoutPreset: FrameLayoutFilterPreset;
  readonly autoSelectFirstCategoryFrame: boolean;
}

const frameIdSchema = z
  .string()
  .regex(/^\d+$/)
  .pipe(z.coerce.number().int().min(1).max(2_147_483_647));

const layoutSchema = z.enum(["1x4", "2x2", "2x3"]);
const modeSchema = z.enum(["idol", "mix"]);

function firstParamValue(
  raw: string | readonly string[] | undefined,
): string | undefined {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate !== "string") return undefined;
  const trimmed = candidate.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Parses `/studio` searchParams (`frameId`, `layout`, `mode`) safely on both
 * server (SSR) and client, returning `null` for any missing or invalid value.
 */
export function parseStudioSearchParams(
  raw: RawStudioSearchParams | null | undefined,
): StudioDeepLinkParams {
  if (!raw) return EMPTY_STUDIO_DEEP_LINK;

  const rawFrameId = firstParamValue(raw.frameId);
  const rawLayout = firstParamValue(raw.layout)?.toLowerCase();
  const rawMode = firstParamValue(raw.mode)?.toLowerCase();

  const parsedFrameId = rawFrameId ? frameIdSchema.safeParse(rawFrameId) : null;
  const parsedLayout = rawLayout ? layoutSchema.safeParse(rawLayout) : null;
  const parsedMode = rawMode ? modeSchema.safeParse(rawMode) : null;

  return {
    frameId: parsedFrameId?.success ? parsedFrameId.data : null,
    layout: parsedLayout?.success ? parsedLayout.data : null,
    mode: parsedMode?.success ? parsedMode.data : null,
  };
}

/**
 * Client-side URL adapter. Preserve the old Next searchParams contract:
 * the first occurrence wins (including an empty/invalid first value).
 * Only the three recognized keys are read.
 */
export function parseStudioUrlSearchParams(
  raw: Pick<URLSearchParams, "get"> | null | undefined,
): StudioDeepLinkParams {
  if (!raw) return EMPTY_STUDIO_DEEP_LINK;
  return parseStudioSearchParams({
    frameId: raw.get("frameId") ?? undefined,
    layout: raw.get("layout") ?? undefined,
    mode: raw.get("mode") ?? undefined,
  });
}

export function hasStudioDeepLink(
  params: StudioDeepLinkParams | null | undefined,
): boolean {
  if (!params) return false;
  return (
    params.frameId !== null || params.layout !== null || params.mode !== null
  );
}

export function buildStudioDeepLinkKey(
  params: StudioDeepLinkParams | null | undefined,
): string {
  if (!params) return "||";
  return `${params.frameId ?? ""}|${params.layout ?? ""}|${params.mode ?? ""}`;
}

/**
 * Maps validated deep-link params into concrete Studio Capture & Catalog presets.
 */
export function resolveStudioDeepLink(
  params: StudioDeepLinkParams | null | undefined,
): StudioResolvedDeepLink {
  const safe = params ?? EMPTY_STUDIO_DEEP_LINK;
  const isIdolMode = safe.mode === "idol";
  const isMixMode = safe.mode === "mix";

  return {
    frameId: safe.frameId,
    layoutPreset: safe.layout ?? "1x4",
    flowMode: safe.frameId !== null || isIdolMode ? "frame-first" : "shoot-first",
    shootExtra: isMixMode,
    poseGuide: isIdolMode ? "idol" : "off",
    ghostOverlayEnabled: true,
    catalogCategory: isIdolMode ? IDOL_CATEGORY_SLUG : "all",
    catalogLayoutPreset: safe.layout ?? "all",
    autoSelectFirstCategoryFrame: isIdolMode && safe.frameId === null,
  };
}
