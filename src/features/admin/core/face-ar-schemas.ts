import { z } from "zod";

const faceEffectCategoryEnum = z.enum(["funny", "cute"]);
const faceAccessoryZoneEnum = z.enum([
  "head_top",
  "eyes",
  "neck_mouth",
  "cheeks_nose",
]);
const faceAccessoryModeEnum = z.enum(["glb_3d", "face_mesh", "overlay_25d"]);

export const faceWarpParamsSchema = z.object({
  mouthScale: z.number().min(-1).max(1).default(0),
  eyeScale: z.number().min(-1).max(1).default(0),
  cheekPuff: z.number().min(-1).max(1).default(0),
  faceShrink: z.number().min(-1).max(1).default(0),
  jawSlim: z.number().min(-1).max(1).default(0),
  waveAmp: z.number().min(0).max(1).default(0),
  fisheye: z.number().min(-1).max(1).default(0),
  stretchY: z.number().min(-1).max(1).default(0),
  poutWarp: z.number().min(-1).max(1).default(0),
});

export const createFaceEffectSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên hiệu ứng.").max(60),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug chỉ gồm chữ thường, số và dấu gạch ngang.")
    .max(60)
    .optional(),
  category: faceEffectCategoryEnum.default("funny"),
  shaderParams: faceWarpParamsSchema,
  defaultIntensity: z.number().int().min(0).max(100).default(75),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(100),
});

export const updateFaceEffectSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  category: faceEffectCategoryEnum.optional(),
  shaderParams: faceWarpParamsSchema.optional(),
  defaultIntensity: z.number().int().min(0).max(100).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const accessoryTransformSchema = z.object({
  scale: z.number().min(0.2).max(3).default(1),
  offsetX: z.number().min(-15).max(15).default(0),
  offsetY: z.number().min(-15).max(15).default(0),
  offsetZ: z.number().min(-15).max(15).default(0),
  rotX: z.number().min(-90).max(90).default(0),
  rotY: z.number().min(-180).max(180).default(0),
  rotZ: z.number().min(-90).max(90).default(0),
});

export const updateFaceAccessorySchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  zone: faceAccessoryZoneEnum.optional(),
  renderMode: faceAccessoryModeEnum.optional(),
  transformConfig: accessoryTransformSchema.optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export const MAX_ACCESSORY_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_THUMB_FILE_BYTES = 3 * 1024 * 1024;

export function detectAccessoryAssetFormat(
  bytes: Uint8Array,
  filename: string,
): { ext: "glb" | "png" | "webp"; mime: string } | null {
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x67 &&
    bytes[1] === 0x6c &&
    bytes[2] === 0x54 &&
    bytes[3] === 0x46
  ) {
    return { ext: "glb", mime: "model/gltf-binary" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  if (filename.toLowerCase().endsWith(".glb") && bytes.length > 0) {
    return null;
  }
  return null;
}
