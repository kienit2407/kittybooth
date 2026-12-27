import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { communityQuery } from "./db";
import { CommunityError } from "./image";
export const idSchema = z.string().uuid();
export const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const reasons = ["privacy", "inappropriate", "spam", "other"] as const;
export const reasonSchema = z.enum(reasons);
export const statuses = ["pending", "published", "rejected", "removed"] as const;
export function ownerHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function matchesOwner(hash: string, token?: string | null) {
  if (!token || !tokenSchema.safeParse(token).success) return false;
  const expected = Buffer.from(hash, "hex"), actual = Buffer.from(ownerHash(token), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function digest(value: string) {
  const secret = process.env.COMMUNITY_RATE_SECRET ?? "";
  if (secret.length < 32) throw new Error("COMMUNITY_RATE_SECRET missing");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function actorHash(request: Request) {
  const actor = tokenSchema.safeParse(request.headers.get("x-kb-actor"));
  if (!actor.success) throw new CommunityError(400, "Phiên cộng đồng chưa sẵn sàng. Vui lòng tải lại.");
  return digest(`actor:${actor.data}`);
}
export async function checkRate(request: Request, action: string, limit: number, seconds: number) {
  // Vercel-controlled forwarding header; never store addresses in clear text. Missing IP uses a shared conservative limit.
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "shared";
  const window = Math.floor(Date.now() / (seconds * 1000));
  const expires = new Date((window + 1) * seconds * 1000).toISOString();
  const key = digest(`${action}:${ip}:${window}`);
  const rows = await communityQuery<{count:number}>(`INSERT INTO community_rate_limits(key,count,expires_at) VALUES ($1,1,$2)
    ON CONFLICT(key) DO UPDATE SET count=community_rate_limits.count+1 RETURNING count`, [key,expires]);
  if (!rows[0] || rows[0].count > limit) throw new CommunityError(429, "Bạn thao tác hơi nhanh. Vui lòng thử lại sau.");
  // Opportunistic bounded cleanup, no background scheduler required for ephemeral digests.
  if (rows[0]?.count === 1) await communityQuery("DELETE FROM community_rate_limits WHERE expires_at < now() AND key IN (SELECT key FROM community_rate_limits WHERE expires_at < now() LIMIT 100)");
}
export function safeNickname(raw: string | null) {
  let name = ""; try { name = decodeURIComponent(raw ?? "").trim().normalize("NFC"); } catch { throw new CommunityError(400,"Biệt danh không hợp lệ."); }
  if (name.length > 40 || /[\p{Cc}\p{Cf}]/u.test(name)) throw new CommunityError(400,"Biệt danh tối đa 40 ký tự và không chứa ký tự đặc biệt điều khiển.");
  return name || null;
}
