import type { PoseCategory } from "@/features/studio/core/pose-catalog";
import type { FrameSlot } from "@/lib/frame-slot-schema";

export type FrameShape = "square" | "bigrectangle" | "grid" | "custom";
export type FrameLayoutType = "standard" | "custom_5";
export type AdminTabKey =
  | "frames"
  | "categories"
  | "stickers"
  | "poses"
  | "face-effects"
  | "face-accessories"
  | "submissions"
  | "community";

export interface AdminUserSummary {
  email: string;
  name: string;
  picture?: string;
}

export interface AdminCategoryItem {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  frameCount: number;
  unverifiedCount: number;
  createdAt: string;
}

export interface AdminFrameCategoryRef {
  id: number;
  name: string;
  slug: string;
}

export interface AdminFrameItem {
  id: number;
  categoryId: number;
  sourceFilename: string;
  name: string;
  frameShape: FrameShape;
  layoutType: FrameLayoutType;
  imageUrl: string;
  thumbnailUrl: string;
  canvasWidth: number;
  canvasHeight: number;
  slots: FrameSlot[];
  slotCount: number;
  isPro: boolean;
  isVerified: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  category: AdminFrameCategoryRef;
}

export interface AdminFramesSummary {
  totalFrames: number;
  verifiedCount: number;
  unverifiedCount: number;
  publishedCount: number;
  hiddenApprovedCount: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface AdminFramesResponse {
  data: AdminFrameItem[];
  pagination: PaginationMeta;
  summary: AdminFramesSummary;
}

export interface AdminStickerItem {
  id: number;
  name: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface AdminStickersResponse {
  data: AdminStickerItem[];
  categories: string[];
}

export interface AdminPoseItem {
  id: number;
  title: string;
  category: PoseCategory;
  imageUrl: string;
  r2Key: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface AdminPosesResponse {
  data: AdminPoseItem[];
}

export interface PresignUploadResponse {
  key: string;
  uploadUrl: string;
  publicUrl: string;
  expiresInSeconds: number;
}

export interface AdminApiErrorShape {
  error: string;
  message?: string;
  issues?: Array<{ path: string; message: string }>;
}
