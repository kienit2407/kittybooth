export type FaceEffectCategory = "funny" | "cute";

export const FACE_EFFECT_CATEGORIES: readonly FaceEffectCategory[] = [
  "funny",
  "cute",
] as const;

export interface FaceWarpParams {
  readonly mouthScale: number;
  readonly eyeScale: number;
  readonly cheekPuff: number;
  readonly faceShrink: number;
  readonly jawSlim: number;
  readonly waveAmp: number;
  readonly fisheye: number;
  readonly stretchY: number;
  readonly poutWarp: number;
}

export const EMPTY_FACE_WARP_PARAMS: FaceWarpParams = {
  mouthScale: 0,
  eyeScale: 0,
  cheekPuff: 0,
  faceShrink: 0,
  jawSlim: 0,
  waveAmp: 0,
  fisheye: 0,
  stretchY: 0,
  poutWarp: 0,
};

export function clampWarpParam(value: number, min = -1, max = 1): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(min, Math.min(max, Math.round(value * 1000) / 1000));
}

export function normalizeFaceWarpParams(
  raw?: Partial<FaceWarpParams> | null,
): FaceWarpParams {
  return {
    mouthScale: clampWarpParam(raw?.mouthScale ?? 0),
    eyeScale: clampWarpParam(raw?.eyeScale ?? 0),
    cheekPuff: clampWarpParam(raw?.cheekPuff ?? 0),
    faceShrink: clampWarpParam(raw?.faceShrink ?? 0),
    jawSlim: clampWarpParam(raw?.jawSlim ?? 0),
    waveAmp: clampWarpParam(raw?.waveAmp ?? 0, 0, 1),
    fisheye: clampWarpParam(raw?.fisheye ?? 0),
    stretchY: clampWarpParam(raw?.stretchY ?? 0),
    poutWarp: clampWarpParam(raw?.poutWarp ?? 0),
  };
}

export interface FaceEffectItem {
  readonly id: number;
  readonly slug: string;
  readonly name: string;
  readonly category: FaceEffectCategory;
  readonly shaderParams: FaceWarpParams;
  readonly defaultIntensity: number;
  readonly thumbnailUrl: string | null;
  readonly isActive: boolean;
  readonly sortOrder: number;
}

export type FaceAccessoryZone =
  | "head_top"
  | "eyes"
  | "neck_mouth"
  | "cheeks_nose";

export const FACE_ACCESSORY_ZONES: readonly FaceAccessoryZone[] = [
  "head_top",
  "eyes",
  "neck_mouth",
  "cheeks_nose",
] as const;

export const FACE_ACCESSORY_ZONE_LABELS: Record<FaceAccessoryZone, string> = {
  head_top: "Đầu & Tóc",
  eyes: "Mắt",
  neck_mouth: "Cổ & Miệng",
  cheeks_nose: "Da mặt",
};

export type FaceAccessoryRenderMode = "glb_3d" | "face_mesh" | "overlay_25d";

export const FACE_ACCESSORY_RENDER_MODES: readonly FaceAccessoryRenderMode[] = [
  "glb_3d",
  "face_mesh",
  "overlay_25d",
] as const;

export interface AccessoryTransformConfig {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly rotX: number;
  readonly rotY: number;
  readonly rotZ: number;
}

export const DEFAULT_ACCESSORY_TRANSFORM: AccessoryTransformConfig = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  offsetZ: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
};

export function normalizeAccessoryTransform(
  raw?: Partial<AccessoryTransformConfig> | null,
): AccessoryTransformConfig {
  const num = (v: unknown, fallback: number, min: number, max: number) => {
    const n = typeof v === "number" && Number.isFinite(v) ? v : fallback;
    return Math.max(min, Math.min(max, Math.round(n * 1000) / 1000));
  };
  return {
    scale: num(raw?.scale, 1, 0.2, 3),
    offsetX: num(raw?.offsetX, 0, -15, 15),
    offsetY: num(raw?.offsetY, 0, -15, 15),
    offsetZ: num(raw?.offsetZ, 0, -15, 15),
    rotX: num(raw?.rotX, 0, -90, 90),
    rotY: num(raw?.rotY, 0, -180, 180),
    rotZ: num(raw?.rotZ, 0, -90, 90),
  };
}

export interface FaceAccessoryItem {
  readonly id: number;
  readonly slug: string;
  readonly name: string;
  readonly zone: FaceAccessoryZone;
  readonly renderMode: FaceAccessoryRenderMode;
  readonly assetUrl: string;
  readonly r2Key?: string;
  readonly thumbnailUrl: string | null;
  readonly thumbnailR2Key?: string | null;
  readonly transformConfig: AccessoryTransformConfig;
  readonly isActive: boolean;
  readonly sortOrder: number;
}

export type ActiveAccessoriesByZone = Partial<
  Record<FaceAccessoryZone, string | null>
>;

export interface ShotFaceArConfig {
  readonly effectSlug: string | null;
  readonly effectIntensity: number;
  readonly accessories: ActiveAccessoriesByZone;
}

export const EMPTY_FACE_AR_CONFIG: ShotFaceArConfig = {
  effectSlug: null,
  effectIntensity: 75,
  accessories: {},
};

export function hasActiveFaceAr(config?: ShotFaceArConfig | null): boolean {
  if (!config) return false;
  if (config.effectSlug && config.effectIntensity > 0) return true;
  return Object.values(config.accessories ?? {}).some(
    (slug) => typeof slug === "string" && slug.length > 0,
  );
}

export function countActiveAccessories(
  accessories?: ActiveAccessoriesByZone | null,
): number {
  if (!accessories) return 0;
  return Object.values(accessories).filter(
    (slug) => typeof slug === "string" && slug.length > 0,
  ).length;
}

export function cloneFaceArConfig(
  config?: ShotFaceArConfig | null,
): ShotFaceArConfig {
  if (!config) return { ...EMPTY_FACE_AR_CONFIG, accessories: {} };
  return {
    effectSlug: config.effectSlug ?? null,
    effectIntensity: Math.max(
      0,
      Math.min(100, Math.round(config.effectIntensity ?? 75)),
    ),
    accessories: { ...(config.accessories ?? {}) },
  };
}

export function faceArConfigSignature(config?: ShotFaceArConfig | null): string {
  if (!config || !hasActiveFaceAr(config)) return "none";
  const accKey = FACE_ACCESSORY_ZONES.map(
    (z) => `${z}:${config.accessories?.[z] ?? ""}`,
  ).join("|");
  return `${config.effectSlug ?? ""}@${Math.round(config.effectIntensity)}#${accKey}`;
}
