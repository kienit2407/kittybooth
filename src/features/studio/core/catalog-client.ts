import { z } from "zod";
import { frameSlotSchema } from "@/lib/frame-slot-schema";
import type { StickerCatalogItem } from "./editor-types";
import type {
  FrameLayoutFilterPreset,
  StudioCategory,
  StudioFrame,
} from "./studio-types";

const studioCategorySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
  sortOrder: z.number().int(),
  frameCount: z.number().int(),
});

const studioFrameSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  sourceFilename: z.string(),
  frameShape: z.string(),
  layoutType: z.string(),
  imageUrl: z.string().url(),
  thumbnailUrl: z.string().url(),
  canvasWidth: z.number().int().positive(),
  canvasHeight: z.number().int().positive(),
  slots: z.array(frameSlotSchema),
  slotCount: z.number().int().min(0),
  isPro: z.boolean(),
  isVerified: z.boolean(),
  category: z.object({
    id: z.number().int(),
    name: z.string(),
    slug: z.string(),
  }),
});

const categoriesResponseSchema = z.object({
  data: z.array(studioCategorySchema),
});

const framesResponseSchema = z.object({
  data: z.array(studioFrameSchema),
  pagination: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
    hasMore: z.boolean(),
  }),
});

const singleFrameResponseSchema = z.object({
  data: studioFrameSchema,
});

const stickerItemSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  category: z.string(),
  imageUrl: z.string().url(),
  sortOrder: z.number().int(),
});

const stickersResponseSchema = z.object({
  data: z.array(stickerItemSchema),
  categories: z.array(z.string()),
});

export interface StudioStickersResponse {
  readonly items: readonly StickerCatalogItem[];
  readonly categories: readonly string[];
}

export interface StudioFramesPage {
  readonly items: readonly StudioFrame[];
  readonly total: number;
  readonly page: number;
  readonly hasMore: boolean;
}

export async function fetchStudioCategories(
  signal?: AbortSignal,
): Promise<readonly StudioCategory[]> {
  const res = await fetch("/api/v1/categories", { signal, cache: "no-store" });
  if (!res.ok) {
    throw new Error("Không thể tải danh mục khung ảnh.");
  }
  const json: unknown = await res.json();
  const parsed = categoriesResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Dữ liệu danh mục khung ảnh không hợp lệ.");
  }
  return parsed.data.data;
}

export async function fetchStudioFrames(params: {
  category?: string;
  preset?: FrameLayoutFilterPreset;
  q?: string;
  page?: number;
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}): Promise<StudioFramesPage> {
  const search = new URLSearchParams();
  if (params.category && params.category !== "all") {
    search.set("category", params.category);
  }
  if (params.preset && params.preset !== "all") {
    search.set("preset", params.preset);
  }
  if (params.q?.trim()) {
    search.set("q", params.q.trim());
  }
  search.set("page", String(params.page ?? 1));
  search.set("limit", String(params.limit ?? 24));
  if (typeof params.offset === "number") {
    search.set("offset", String(Math.max(0, Math.floor(params.offset))));
  }

  const res = await fetch(`/api/v1/frames?${search.toString()}`, {
    signal: params.signal,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Không thể tải danh sách khung ảnh.");
  }
  const json: unknown = await res.json();
  const parsed = framesResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Dữ liệu danh sách khung ảnh không hợp lệ.");
  }

  return {
    items: parsed.data.data,
    total: parsed.data.pagination.total,
    page: parsed.data.pagination.page,
    hasMore: parsed.data.pagination.hasMore,
  };
}

export async function fetchStudioFrameById(
  frameId: number,
  signal?: AbortSignal,
): Promise<StudioFrame | null> {
  const res = await fetch(`/api/v1/frames/${frameId}`, { signal, cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error("Không thể tải khung ảnh đã chọn.");
  }
  const json: unknown = await res.json();
  const parsed = singleFrameResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Dữ liệu khung ảnh không hợp lệ.");
  }
  return parsed.data.data;
}

export async function fetchStudioStickers(params?: {
  category?: string;
  q?: string;
  signal?: AbortSignal;
}): Promise<StudioStickersResponse> {
  const search = new URLSearchParams();
  if (params?.category && params.category !== "all") {
    search.set("category", params.category);
  }
  if (params?.q?.trim()) {
    search.set("q", params.q.trim());
  }
  const qs = search.toString();
  const res = await fetch(qs ? `/api/v1/stickers?${qs}` : "/api/v1/stickers", {
    signal: params?.signal,
  });
  if (!res.ok) {
    throw new Error("Không thể tải kho sticker.");
  }
  const json: unknown = await res.json();
  const parsed = stickersResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("Dữ liệu sticker không hợp lệ.");
  }
  return {
    items: parsed.data.data,
    categories: parsed.data.categories,
  };
}
