import type { FrameSlot } from "@/lib/frame-slot-schema";
import type { ShotFaceArConfig } from "./face-ar-types";

export type CaptureFlowMode = "shoot-first" | "frame-first";

export type CaptureLayoutPresetId = "1x4" | "2x2" | "2x3";
export type FrameLayoutFilterPreset = "all" | CaptureLayoutPresetId;

export interface FillLightPreset {
  readonly id: "white" | "warm" | "peach";
  readonly label: string;
  readonly warmth: number;
  readonly hex: string;
}

export const FILL_LIGHT_PRESETS: readonly FillLightPreset[] = [
  { id: "warm", label: "Ánh ấm", warmth: 0, hex: "#FFD699" },
  { id: "white", label: "Trắng sáng", warmth: 50, hex: "#FFFFFF" },
  { id: "peach", label: "Ánh lạnh", warmth: 100, hex: "#D4E8FF" },
] as const;

export interface CaptureLayoutPreset {
  readonly id: CaptureLayoutPresetId;
  readonly label: string;
  readonly description: string;
  readonly baseShotCount: number;
  readonly extraShotCount: number;
  readonly aspectRatio: number;
}

const DEFAULT_LAYOUT_PRESET: CaptureLayoutPreset = {
  id: "1x4",
  label: "Dải dọc 1×4",
  description: "4 tấm kinh điển",
  baseShotCount: 4,
  extraShotCount: 6,
  aspectRatio: 4 / 3,
};

export const CAPTURE_LAYOUT_PRESETS: readonly CaptureLayoutPreset[] = [
  DEFAULT_LAYOUT_PRESET,
  {
    id: "2x2",
    label: "Lưới vuông 2×2",
    description: "4 tấm cân đối",
    baseShotCount: 4,
    extraShotCount: 6,
    aspectRatio: 1,
  },
  {
    id: "2x3",
    label: "Lưới lớn 2×3",
    description: "6 tấm siêu vui",
    baseShotCount: 6,
    extraShotCount: 8,
    aspectRatio: 4 / 3,
  },
] as const;

export type CameraFacingMode = "user" | "environment";

export type CameraErrorCode =
  | "permission-denied"
  | "not-found"
  | "in-use"
  | "unsupported"
  | "timeout"
  | "unknown";

export type CameraStatus =
  | { readonly kind: "pre-prompt" }
  | { readonly kind: "requesting"; readonly sourceLabel?: string }
  | {
      readonly kind: "ready";
      readonly facingMode: CameraFacingMode;
      readonly width: number;
      readonly height: number;
      readonly deviceLabel: string;
    }
  | { readonly kind: "paused-background" }
  | {
      readonly kind: "error";
      readonly code: CameraErrorCode;
      readonly title: string;
      readonly message: string;
      readonly recoverySteps: readonly string[];
      readonly canRetry: boolean;
    };

export type ShotSource = "camera" | "upload";

export interface StudioShot {
  readonly id: string;
  readonly slotIndex: number;
  readonly source: ShotSource;
  readonly blob: Blob;
  readonly objectUrl: string;
  readonly previewBlob?: Blob;
  readonly previewObjectUrl?: string;
  readonly width: number;
  readonly height: number;
  readonly mirrored: boolean;
  readonly createdAt: number;
  readonly faceAr?: ShotFaceArConfig;
}

export function getShotPreviewUrl(shot: StudioShot): string {
  return shot.previewObjectUrl ?? shot.objectUrl;
}

export interface BeautySettings {
  readonly smooth: number;
  readonly brighten: number;
  readonly rosy: number;
}

export const DEFAULT_BEAUTY_SETTINGS: BeautySettings = {
  smooth: 28,
  brighten: 15,
  rosy: 18,
};

export type TimerSeconds = 0 | 3 | 5 | 10;

export type PoseGuideMode = "off" | "all" | "solo" | "couple" | "group" | "idol";

export interface CaptureToolbarSettings {
  readonly facingMode: CameraFacingMode;
  readonly mirror: boolean;
  readonly timerSeconds: TimerSeconds;
  readonly gridEnabled: boolean;
  readonly levelerEnabled: boolean;
  readonly fillLightEnabled: boolean;
  readonly fillLightWarmth: number;
  readonly fillLightIntensity: number;
  readonly poseGuide: PoseGuideMode;
  readonly ghostOverlayEnabled: boolean;
  readonly ghostOpacity: number;
  readonly soundMuted: boolean;
  readonly recordVideoEnabled: boolean;
}

export const DEFAULT_TOOLBAR_SETTINGS: CaptureToolbarSettings = {
  facingMode: "user",
  mirror: true,
  timerSeconds: 3,
  gridEnabled: false,
  levelerEnabled: false,
  fillLightEnabled: false,
  fillLightWarmth: 50,
  fillLightIntensity: 92,
  poseGuide: "off",
  ghostOverlayEnabled: true,
  ghostOpacity: 0.48,
  soundMuted: false,
  recordVideoEnabled: false,
};

export interface StudioCategory {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly sortOrder: number;
  readonly frameCount: number;
}

export interface StudioFrame {
  readonly id: number;
  readonly name: string;
  readonly sourceFilename: string;
  readonly frameShape: string;
  readonly layoutType: string;
  readonly imageUrl: string;
  readonly thumbnailUrl: string;
  readonly canvasWidth: number;
  readonly canvasHeight: number;
  readonly slots: readonly FrameSlot[];
  readonly slotCount: number;
  readonly isPro: boolean;
  readonly isVerified: boolean;
  readonly category: {
    readonly id: number;
    readonly name: string;
    readonly slug: string;
  };
}

export type LevelerReading =
  | { readonly kind: "idle" }
  | { readonly kind: "needs-ios-permission" }
  | { readonly kind: "denied" }
  | { readonly kind: "unsupported" }
  | { readonly kind: "active"; readonly tiltDeg: number; readonly isLevel: boolean };

export type VideoFileExtension = "mp4" | "webm";

export interface RecordedVideoClip {
  readonly blob: Blob;
  readonly objectUrl: string;
  readonly mimeType: string;
  readonly extension: VideoFileExtension;
  readonly filename: string;
  readonly durationMs: number;
}

export function getLayoutPreset(id: CaptureLayoutPresetId): CaptureLayoutPreset {
  return (
    CAPTURE_LAYOUT_PRESETS.find((preset) => preset.id === id) ??
    DEFAULT_LAYOUT_PRESET
  );
}

export function computeTargetShotCount(params: {
  flowMode: CaptureFlowMode;
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  activeFrame: StudioFrame | null;
}): number {
  if (params.flowMode === "frame-first" && params.activeFrame) {
    const base = Math.max(
      1,
      params.activeFrame.slots.length || params.activeFrame.slotCount || 4,
    );
    return params.shootExtra ? base + 2 : base;
  }
  const preset = getLayoutPreset(params.layoutPreset);
  return params.shootExtra ? preset.extraShotCount : preset.baseShotCount;
}

export function formatShootExtraSummary(baseCount: number): string {
  const safeBase = Math.max(1, Math.round(baseCount));
  return `Chụp ${safeBase + 2} tấm → chọn ${safeBase} tấm đẹp nhất`;
}

export function stripFrameCategoryPrefix(name: string): string {
  return name.replace(/^Frame\s+/i, "").trim();
}

export function clampBeautyValue(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function formatKittyBoothFilename(
  extension: "png" | VideoFileExtension,
  date: Date = new Date(),
): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `KittyBooth_${yyyy}${mm}${dd}_${hh}${mi}${ss}.${extension}`;
}

export function toStoryFilename(filename: string): string {
  const trimmed = filename.trim() || "KittyBooth.png";
  if (/_story\.png$/i.test(trimmed)) return trimmed;
  if (/\.png$/i.test(trimmed)) {
    return trimmed.replace(/\.png$/i, "_story.png");
  }
  return `${trimmed}_story.png`;
}

export function computeFillLightColor(warmth: number, intensity = 100): string {
  const w = Math.max(0, Math.min(100, warmth));
  const clampedIntensity = Math.max(50, Math.min(100, intensity));

  let r: number;
  let g: number;
  let b: number;

  if (w <= 50) {
    const t = w / 50;
    // Warm glow (#FFD9A0) -> Pure bright white (#FFFFFF)
    r = 255;
    g = 217 + t * (255 - 217);
    b = 160 + t * (255 - 160);
  } else {
    const t = (w - 50) / 50;
    // Pure bright white (#FFFFFF) -> Crisp cool daylight (#D6E8FF)
    r = 255 + t * (214 - 255);
    g = 255 + t * (232 - 255);
    b = 255;
  }

  // Scale brightness noticeably from 50% (dim ambient) to 100% (maximum radiant lamp)
  const brightness = 0.42 + ((clampedIntensity - 50) / 50) * 0.58;
  const fr = Math.round(r * brightness);
  const fg = Math.round(g * brightness);
  const fb = Math.round(b * brightness);
  return `rgb(${fr}, ${fg}, ${fb})`;
}
