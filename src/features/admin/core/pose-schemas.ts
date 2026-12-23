import { z } from "zod";
import { POSE_CATEGORIES } from "@/features/studio/core/pose-catalog";

export const poseCategorySchema = z.enum(POSE_CATEGORIES);

export const adminPosesQuerySchema = z.object({
  category: z.enum(["all", ...POSE_CATEGORIES]).optional(),
  is_active: z.enum(["true", "false", "all"]).default("all"),
});

export const updatePoseSchema = z
  .object({
    title: z.string().trim().min(1, "Tên dáng chụp không được để trống.").max(80).optional(),
    category: poseCategorySchema.optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần ít nhất một trường để cập nhật pose.",
  });
