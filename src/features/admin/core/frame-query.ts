import { eq, ilike, or, type SQL } from "drizzle-orm";
import { categories, frames } from "@/lib/db/schema";

export interface AdminFramesFilterInput {
  is_verified: "all" | "true" | "false";
  visibility?: "all" | "visible" | "hidden";
  category?: string;
  shape?: "square" | "bigrectangle" | "grid" | "custom";
  layout?: "standard" | "custom_5";
  q?: string;
}

export function buildAdminFrameConditions(input: AdminFramesFilterInput): SQL[] {
  const conditions: SQL[] = [];

  if (input.is_verified === "true") {
    conditions.push(eq(frames.isVerified, true));
  } else if (input.is_verified === "false") {
    conditions.push(eq(frames.isVerified, false));
  }

  if (input.visibility === "visible") conditions.push(eq(frames.isPublished, true));
  else if (input.visibility === "hidden") conditions.push(eq(frames.isVerified, true), eq(frames.isPublished, false));

  if (input.category) {
    if (/^\d+$/.test(input.category)) {
      conditions.push(eq(categories.id, Number(input.category)));
    } else {
      conditions.push(eq(categories.slug, input.category.toLowerCase()));
    }
  }

  if (input.shape) conditions.push(eq(frames.frameShape, input.shape));
  if (input.layout) conditions.push(eq(frames.layoutType, input.layout));

  if (input.q) {
    const pattern = `%${input.q.replace(/[%_\\]/g, "\\$&")}%`;
    const searchCond = or(
      ilike(frames.name, pattern),
      ilike(frames.sourceFilename, pattern),
      ilike(categories.name, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  return conditions;
}

export const adminFrameSelectFields = {
  id: frames.id,
  categoryId: frames.categoryId,
  sourceFilename: frames.sourceFilename,
  name: frames.name,
  frameShape: frames.frameShape,
  layoutType: frames.layoutType,
  imageUrl: frames.imageUrl,
  thumbnailUrl: frames.thumbnailUrl,
  canvasWidth: frames.canvasWidth,
  canvasHeight: frames.canvasHeight,
  slots: frames.slots,
  isPro: frames.isPro,
  isVerified: frames.isVerified,
  isPublished: frames.isPublished,
  createdAt: frames.createdAt,
  updatedAt: frames.updatedAt,
  category: {
    id: categories.id,
    name: categories.name,
    slug: categories.slug,
  },
};
