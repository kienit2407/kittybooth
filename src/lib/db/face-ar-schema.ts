import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import {
  DEFAULT_ACCESSORY_TRANSFORM,
  EMPTY_FACE_WARP_PARAMS,
  type AccessoryTransformConfig,
  type FaceWarpParams,
} from "@/features/studio/core/face-ar-types";

export const faceEffects = pgTable(
  "face_effects",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull().default("funny"),
    shaderParams: jsonb("shader_params")
      .$type<FaceWarpParams>()
      .notNull()
      .default(EMPTY_FACE_WARP_PARAMS),
    defaultIntensity: integer("default_intensity").notNull().default(75),
    thumbnailUrl: text("thumbnail_url"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("face_effects_active_sort_idx").on(table.isActive, table.sortOrder),
  ],
);

export const faceAccessories = pgTable(
  "face_accessories",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    zone: text("zone").notNull().default("head_top"),
    renderMode: text("render_mode").notNull().default("glb_3d"),
    assetUrl: text("asset_url").notNull(),
    r2Key: text("r2_key").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    thumbnailR2Key: text("thumbnail_r2_key"),
    transformConfig: jsonb("transform_config")
      .$type<AccessoryTransformConfig>()
      .notNull()
      .default(DEFAULT_ACCESSORY_TRANSFORM),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("face_accessories_active_zone_sort_idx").on(
      table.isActive,
      table.zone,
      table.sortOrder,
    ),
  ],
);

export type FaceEffectRow = typeof faceEffects.$inferSelect;
export type NewFaceEffectRow = typeof faceEffects.$inferInsert;
export type FaceAccessoryRow = typeof faceAccessories.$inferSelect;
export type NewFaceAccessoryRow = typeof faceAccessories.$inferInsert;
