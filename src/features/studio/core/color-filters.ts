import type { ColorFilterId } from "./editor-types";

export interface ColorFilterTint {
  readonly color: string;
  readonly alpha: number;
  readonly composite: GlobalCompositeOperation;
}

export interface ColorFilterPreset {
  readonly id: ColorFilterId;
  readonly label: string;
  readonly tag: string;
  readonly swatch: string;
  readonly brightness: number;
  readonly contrast: number;
  readonly saturate: number;
  readonly sepia: number;
  readonly grayscale: number;
  readonly hueRotateDeg: number;
  readonly tint: ColorFilterTint | null;
}

export const COLOR_FILTER_PRESETS: readonly ColorFilterPreset[] = [
  {
    id: "original",
    label: "Nguyên bản",
    tag: "Gốc",
    swatch: "#F5ECDC",
    brightness: 1,
    contrast: 1,
    saturate: 1,
    sepia: 0,
    grayscale: 0,
    hueRotateDeg: 0,
    tint: null,
  },
  {
    id: "pastel-peach",
    label: "Pastel Peach",
    tag: "Hàn Quốc",
    swatch: "#FFD6C4",
    brightness: 1.08,
    contrast: 0.94,
    saturate: 1.12,
    sepia: 0.08,
    grayscale: 0,
    hueRotateDeg: -6,
    tint: { color: "rgb(255, 198, 178)", alpha: 0.16, composite: "soft-light" },
  },
  {
    id: "milk-tea",
    label: "Milk Tea",
    tag: "Ấm dịu",
    swatch: "#E6CDB2",
    brightness: 1.04,
    contrast: 0.92,
    saturate: 0.88,
    sepia: 0.24,
    grayscale: 0,
    hueRotateDeg: -4,
    tint: { color: "rgb(225, 194, 158)", alpha: 0.18, composite: "multiply" },
  },
  {
    id: "fuji-film",
    label: "Fuji Film",
    tag: "Máy phim",
    swatch: "#CBE3D7",
    brightness: 1.03,
    contrast: 1.08,
    saturate: 1.14,
    sepia: 0.06,
    grayscale: 0,
    hueRotateDeg: 4,
    tint: { color: "rgb(176, 224, 206)", alpha: 0.12, composite: "soft-light" },
  },
  {
    id: "vintage-90s",
    label: "Vintage 90s",
    tag: "Hoài niệm",
    swatch: "#DEC39E",
    brightness: 1.02,
    contrast: 0.9,
    saturate: 0.82,
    sepia: 0.36,
    grayscale: 0,
    hueRotateDeg: -10,
    tint: { color: "rgb(245, 206, 146)", alpha: 0.18, composite: "overlay" },
  },
  {
    id: "cool-tone",
    label: "Cool Tone",
    tag: "Trong trẻo",
    swatch: "#CFE3FA",
    brightness: 1.06,
    contrast: 1.04,
    saturate: 0.96,
    sepia: 0,
    grayscale: 0,
    hueRotateDeg: 10,
    tint: { color: "rgb(184, 218, 255)", alpha: 0.16, composite: "soft-light" },
  },
  {
    id: "rosy-glow",
    label: "Rosy Glow",
    tag: "Hồng hào",
    swatch: "#FCC8D5",
    brightness: 1.08,
    contrast: 0.97,
    saturate: 1.18,
    sepia: 0.04,
    grayscale: 0,
    hueRotateDeg: -10,
    tint: { color: "rgb(255, 174, 196)", alpha: 0.16, composite: "screen" },
  },
  {
    id: "creamy-latte",
    label: "Creamy Latte",
    tag: "Kem mịn",
    swatch: "#F1DFC6",
    brightness: 1.09,
    contrast: 0.89,
    saturate: 0.92,
    sepia: 0.16,
    grayscale: 0,
    hueRotateDeg: -2,
    tint: { color: "rgb(255, 240, 214)", alpha: 0.18, composite: "soft-light" },
  },
  {
    id: "seoul-clean",
    label: "Seoul Clean",
    tag: "Sáng da",
    swatch: "#F6F0EC",
    brightness: 1.11,
    contrast: 1.03,
    saturate: 0.95,
    sepia: 0,
    grayscale: 0,
    hueRotateDeg: 2,
    tint: { color: "rgb(246, 244, 255)", alpha: 0.14, composite: "screen" },
  },
  {
    id: "sakura-soft",
    label: "Sakura Soft",
    tag: "Ngọt ngào",
    swatch: "#FBD6E3",
    brightness: 1.09,
    contrast: 0.93,
    saturate: 1.08,
    sepia: 0.05,
    grayscale: 0,
    hueRotateDeg: -14,
    tint: { color: "rgb(255, 204, 224)", alpha: 0.2, composite: "soft-light" },
  },
  {
    id: "kodak-gold",
    label: "Kodak Gold",
    tag: "Nắng vàng",
    swatch: "#F3D082",
    brightness: 1.05,
    contrast: 1.1,
    saturate: 1.22,
    sepia: 0.2,
    grayscale: 0,
    hueRotateDeg: -6,
    tint: { color: "rgb(255, 212, 128)", alpha: 0.16, composite: "soft-light" },
  },
  {
    id: "matcha-mist",
    label: "Matcha Mist",
    tag: "Nhật Bản",
    swatch: "#CDE3C8",
    brightness: 1.04,
    contrast: 0.95,
    saturate: 0.9,
    sepia: 0.1,
    grayscale: 0,
    hueRotateDeg: 14,
    tint: { color: "rgb(198, 228, 186)", alpha: 0.15, composite: "soft-light" },
  },
  {
    id: "butter-cream",
    label: "Butter Cream",
    tag: "Pastel",
    swatch: "#F9E7A6",
    brightness: 1.08,
    contrast: 0.95,
    saturate: 1.06,
    sepia: 0.12,
    grayscale: 0,
    hueRotateDeg: -3,
    tint: { color: "rgb(255, 236, 173)", alpha: 0.18, composite: "soft-light" },
  },
  {
    id: "classic-bw",
    label: "Classic B&W",
    tag: "Đen trắng",
    swatch: "#5A5350",
    brightness: 1.04,
    contrast: 1.18,
    saturate: 0,
    sepia: 0,
    grayscale: 1,
    hueRotateDeg: 0,
    tint: null,
  },
] as const;

export function clampFilterIntensity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getColorFilterPreset(id: ColorFilterId): ColorFilterPreset {
  return (
    COLOR_FILTER_PRESETS.find((preset) => preset.id === id) ??
    COLOR_FILTER_PRESETS[0]!
  );
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Builds a deterministic CSS / Canvas 2D `ctx.filter` string scaled by 0..100 intensity.
 */
export function buildCanvasFilterString(
  filterId: ColorFilterId,
  intensity: number,
): string {
  const clamped = clampFilterIntensity(intensity);
  if (filterId === "original" || clamped === 0) {
    return "none";
  }

  const preset = getColorFilterPreset(filterId);
  const t = clamped / 100;

  const brightness = lerp(1, preset.brightness, t);
  const contrast = lerp(1, preset.contrast, t);
  const saturate = lerp(1, preset.saturate, t);
  const sepia = lerp(0, preset.sepia, t);
  const grayscale = lerp(0, preset.grayscale, t);
  const hue = lerp(0, preset.hueRotateDeg, t);

  const parts: string[] = [];
  if (Math.abs(brightness - 1) > 0.004) parts.push(`brightness(${brightness.toFixed(3)})`);
  if (Math.abs(contrast - 1) > 0.004) parts.push(`contrast(${contrast.toFixed(3)})`);
  if (Math.abs(saturate - 1) > 0.004) parts.push(`saturate(${saturate.toFixed(3)})`);
  if (sepia > 0.004) parts.push(`sepia(${sepia.toFixed(3)})`);
  if (grayscale > 0.004) parts.push(`grayscale(${grayscale.toFixed(3)})`);
  if (Math.abs(hue) > 0.2) parts.push(`hue-rotate(${hue.toFixed(1)}deg)`);

  return parts.length > 0 ? parts.join(" ") : "none";
}

export function getFilterTintOverlay(
  filterId: ColorFilterId,
  intensity: number,
): ColorFilterTint | null {
  const clamped = clampFilterIntensity(intensity);
  if (filterId === "original" || clamped === 0) return null;

  const preset = getColorFilterPreset(filterId);
  if (!preset.tint) return null;

  const alpha = Number(((preset.tint.alpha * clamped) / 100).toFixed(3));
  if (alpha <= 0.001) return null;

  return {
    color: preset.tint.color,
    alpha,
    composite: preset.tint.composite,
  };
}
