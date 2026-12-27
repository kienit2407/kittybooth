import { z } from "zod";
import { frameSlotSchema, type FrameSlot } from "@/lib/frame-slot-schema";

export const FRAME_SHAPES = [
  "square",
  "bigrectangle",
  "grid",
  "custom",
] as const;

export const FRAME_LAYOUTS = ["standard", "custom_5"] as const;

export const UPLOAD_PREFIXES = [
  "frames/raw/",
  "frames/thumbs/",
  "stickers/",
] as const;

export const STICKER_CATEGORIES = [
  "kitty",
  "cute",
  "sparkle",
  "stamp",
  "custom",
] as const;

export const positiveIntIdSchema = z.coerce
  .number()
  .int()
  .positive()
  .max(2_147_483_647);

export const safeAssetUrlSchema = z
  .string()
  .trim()
  .url("URL tài sản không hợp lệ.")
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === "https:" ||
        (parsed.protocol === "http:" &&
          (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1"))
      );
    } catch {
      return false;
    }
  }, "URL tài sản phải sử dụng giao thức HTTPS hợp lệ.");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug không được để trống.")
  .max(64, "Slug tối đa 64 ký tự.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang.",
  );

export const adminFramesQuerySchema = z.object({
  is_verified: z.enum(["all", "true", "false"]).default("all"),
  visibility: z.enum(["all", "visible", "hidden"]).optional(),
  category: z.string().trim().min(1).max(64).optional(),
  shape: z.enum(FRAME_SHAPES).optional(),
  layout: z.enum(FRAME_LAYOUTS).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createFrameSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên khung ảnh.").max(120),
  categoryId: z.coerce.number().int().positive("Vui lòng chọn danh mục."),
  sourceFilename: z
    .string()
    .trim()
    .min(1, "Thiếu tên tệp nguồn.")
    .max(180),
  frameShape: z.enum(FRAME_SHAPES).default("grid"),
  layoutType: z.enum(FRAME_LAYOUTS).default("standard"),
  imageUrl: safeAssetUrlSchema,
  thumbnailUrl: safeAssetUrlSchema,
  canvasWidth: z.coerce.number().int().min(64).max(12000),
  canvasHeight: z.coerce.number().int().min(64).max(12000),
  slots: z.array(frameSlotSchema).max(16).default([]),
  isVerified: z.literal(false).optional(),
});

export const updateFrameSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    frameShape: z.enum(FRAME_SHAPES).optional(),
    layoutType: z.enum(FRAME_LAYOUTS).optional(),
    imageUrl: safeAssetUrlSchema.optional(),
    thumbnailUrl: safeAssetUrlSchema.optional(),
    canvasWidth: z.coerce.number().int().min(64).max(12000).optional(),
    canvasHeight: z.coerce.number().int().min(64).max(12000).optional(),
    slots: z.array(frameSlotSchema).max(16).optional(),

  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần ít nhất một trường dữ liệu để cập nhật.",
  });

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên danh mục.").max(80),
  slug: slugSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    slug: slugSchema.optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần ít nhất một trường để cập nhật danh mục.",
  });

export const adminStickersQuerySchema = z.object({
  category: z.string().trim().min(1).max(40).optional(),
  q: z.string().trim().min(1).max(80).optional(),
  is_active: z.enum(["all", "true", "false"]).default("all"),
});

export const createStickerSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên sticker.").max(80),
  category: z
    .string()
    .trim()
    .min(1, "Vui lòng chọn nhóm sticker.")
    .max(40)
    .transform((v) => v.toLowerCase()),
  imageUrl: safeAssetUrlSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const updateStickerSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    category: z
      .string()
      .trim()
      .min(1)
      .max(40)
      .transform((v) => v.toLowerCase())
      .optional(),
    imageUrl: safeAssetUrlSchema.optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần ít nhất một trường để cập nhật sticker.",
  });

export const ALLOWED_CONTENT_TYPES = [
  "image/png",
  "image/webp",
  "image/svg+xml",
] as const;

export const presignUploadSchema = z.object({
  prefix: z.enum(UPLOAD_PREFIXES),
  subpath: z
    .string()
    .trim()
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Nhóm con chỉ gồm chữ thường, số và dấu gạch ngang.")
    .optional(),
  filename: z.string().trim().min(1).max(160),
  contentType: z.enum(ALLOWED_CONTENT_TYPES),
  fileSizeBytes: z.coerce
    .number()
    .int()
    .min(1, "Kích thước tệp không hợp lệ.")
    .max(15 * 1024 * 1024, "Tệp tải lên vượt quá giới hạn 15 MB."),
});

export function normalizeSlotList(slots: FrameSlot[]): FrameSlot[] {
  return slots.map((slot, idx) => {
    const w = Number(Math.min(1, Math.max(0.01, slot.w)).toFixed(5));
    const h = Number(Math.min(1, Math.max(0.01, slot.h)).toFixed(5));
    const x = Number(Math.min(Math.max(0, 1 - w), Math.max(0, slot.x)).toFixed(5));
    const y = Number(Math.min(Math.max(0, 1 - h), Math.max(0, slot.y)).toFixed(5));
    return {
      index: idx,
      x,
      y,
      w,
      h,
      rotation: Number(Math.min(180, Math.max(-180, slot.rotation)).toFixed(2)),
    };
  });
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
