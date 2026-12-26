import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const frameSlotSchema = z.object({
  index: z.number().int().min(0),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  w: z.number().gt(0).max(1),
  h: z.number().gt(0).max(1),
  rotation: z.number().min(-180).max(180).default(0),
});

export type FrameSlot = z.infer<typeof frameSlotSchema>;

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("categories_active_sort_idx").on(table.isActive, table.sortOrder)],
);

export const frames = pgTable(
  "frames",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    sourceFilename: text("source_filename").notNull().unique(),
    name: text("name").notNull(),
    frameShape: text("frame_shape").notNull().default("grid"),
    layoutType: text("layout_type").notNull().default("standard"),
    imageUrl: text("image_url").notNull(),
    thumbnailUrl: text("thumbnail_url").notNull(),
    canvasWidth: integer("canvas_width").notNull(),
    canvasHeight: integer("canvas_height").notNull(),
    slots: jsonb("slots").$type<FrameSlot[]>().notNull().default([]),
    visibleLocales: jsonb("visible_locales").$type<string[] | null>().default(null),
    isPro: boolean("is_pro").notNull().default(false),
    isVerified: boolean("is_verified").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("frames_category_idx").on(table.categoryId),
    index("frames_verified_idx").on(table.isVerified),
    check("frames_published_requires_approval", sql`not ${table.isPublished} or ${table.isVerified}`),
    index("frames_shape_layout_idx").on(table.frameShape, table.layoutType),
  ],
);

export const stickers = pgTable(
  "stickers",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    category: text("category").notNull().default("cute"),
    imageUrl: text("image_url").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("stickers_active_category_idx").on(
      table.isActive,
      table.category,
      table.sortOrder,
    ),
  ],
);

export const poses = pgTable(
  "poses",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    category: text("category").notNull().default("solo"),
    imageUrl: text("image_url").notNull(),
    r2Key: text("r2_key").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("poses_active_category_sort_idx").on(
      table.isActive,
      table.category,
      table.sortOrder,
    ),
  ],
);

export const frameSubmissions = pgTable(
  "frame_submissions",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    layoutPreset: text("layout_preset").notNull().default("1x4"),
    categorySuggestion: text("category_suggestion").notNull().default(""),
    creatorName: text("creator_name").notNull().default(""),
    creatorContact: text("creator_contact").notNull().default(""),
    note: text("note").notNull().default(""),
    imageUrl: text("image_url").notNull(),
    r2Key: text("r2_key").notNull(),
    canvasWidth: integer("canvas_width").notNull().default(600),
    canvasHeight: integer("canvas_height").notNull().default(1800),
    status: text("status").notNull().default("pending"),
    approvedFrameId: integer("approved_frame_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("frame_submissions_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
  ],
);

export type CategoryRow = typeof categories.$inferSelect;
export type NewCategoryRow = typeof categories.$inferInsert;
export type FrameRow = typeof frames.$inferSelect;
export type NewFrameRow = typeof frames.$inferInsert;
export type StickerRow = typeof stickers.$inferSelect;
export type NewStickerRow = typeof stickers.$inferInsert;
export type PoseRow = typeof poses.$inferSelect;
export type NewPoseRow = typeof poses.$inferInsert;
export type FrameSubmissionRow = typeof frameSubmissions.$inferSelect;
export type NewFrameSubmissionRow = typeof frameSubmissions.$inferInsert;
