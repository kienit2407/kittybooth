import { index, integer, pgTable, primaryKey, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const communityPosts = pgTable("community_posts", {
  id: uuid("id").primaryKey(), nickname: varchar("nickname", { length: 40 }), ownerHash: text("owner_hash").notNull(),
  width: integer("width").notNull(), height: integer("height").notNull(), status: text("status").notNull().default("uploading"),
  consentVersion: integer("consent_version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }), moderatedAt: timestamp("moderated_at", { withTimezone: true }),
}, (t) => [index("community_feed_idx").on(t.status, t.publishedAt.desc(), t.id.desc()), index("community_queue_idx").on(t.status, t.createdAt.desc(), t.id.desc())]);
export const communityLikes = pgTable("community_likes", {
  postId: uuid("post_id").notNull().references(() => communityPosts.id, { onDelete: "cascade" }), actorHash: text("actor_hash").notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.actorHash] })]);
export const communityReports = pgTable("community_reports", {
  postId: uuid("post_id").notNull().references(() => communityPosts.id, { onDelete: "cascade" }), actorHash: text("actor_hash").notNull(), reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.postId, t.actorHash] })]);
export const communityRateLimits = pgTable("community_rate_limits", {
  key: text("key").primaryKey(), count: integer("count").notNull(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (t) => [index("community_rate_expiry_idx").on(t.expiresAt)]);
