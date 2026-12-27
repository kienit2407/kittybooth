import type { CommunityPost, CommunityStatus } from "@/features/community/core/types";
import { communityQuery } from "./db";
import { CommunityError } from "./image";
import { idSchema, matchesOwner } from "./security";
export type PostRow = Record<string,unknown> & { id:string; nickname:string|null; owner_hash:string; width:number; height:number; status:CommunityStatus; created_at:Date|string; published_at:Date|string|null; likes:number; liked:boolean; reports:number };
const fields = `p.*, (SELECT count(*)::int FROM community_likes l WHERE l.post_id=p.id) AS likes,
 (SELECT count(*)::int FROM community_reports r WHERE r.post_id=p.id) AS reports`;
export function dto(row:PostRow, admin = false):CommunityPost {
  return { id:row.id,nickname:row.nickname,width:row.width,height:row.height,status:row.status,
    createdAt:new Date(row.created_at).toISOString(),publishedAt:row.published_at ? new Date(row.published_at).toISOString():null,
    likes:Number(row.likes ?? 0),liked:row.liked === true,...(admin ? {reports:Number(row.reports ?? 0)}:{}) };
}
export async function findPost(id:string, actor = "") {
  const rows = await communityQuery<PostRow>(`SELECT ${fields}, EXISTS(SELECT 1 FROM community_likes l WHERE l.post_id=p.id AND l.actor_hash=$2) AS liked FROM community_posts p WHERE id=$1`,[id,actor]);
  return rows[0] ?? null;
}
export function assertId(id:string) { if (!idSchema.safeParse(id).success) throw new CommunityError(404,"Không tìm thấy ảnh."); }
export function verifyOwn(row:PostRow|null, token:string|null) { if (!row || !matchesOwner(row.owner_hash,token)) throw new CommunityError(404,"Không tìm thấy ảnh của bạn."); return row; }
const PAGE=24;
function cursorData(cursor:string|null) {
  if (!cursor) return null;
  try { const value=JSON.parse(Buffer.from(cursor,"base64url").toString()); if (!Array.isArray(value)||value.length!==2||typeof value[0]!=="string"||!Number.isFinite(Date.parse(value[0]))||!idSchema.safeParse(value[1]).success) throw new Error(); return [value[0],value[1]] as const; }
  catch { throw new CommunityError(400,"Trang ảnh không hợp lệ. Vui lòng tải lại."); }
}
export async function listPosts(cursor:string|null, actor:string, status:CommunityStatus|"reported"="published", admin=false) {
  const after=cursorData(cursor);
  const col=admin?"created_at":"published_at";
  const filter=status==="reported"?"p.status='published' AND EXISTS(SELECT 1 FROM community_reports r WHERE r.post_id=p.id)":"p.status=$2";
  const params:unknown[]=status==="reported"?[actor]:[actor,status];
  const afterClause=after?` AND (p.${col},p.id) < ($${params.length+1}::timestamptz,$${params.length+2}::uuid)`:"";
  if (after) params.push(...after);
  const rows=await communityQuery<PostRow>(`SELECT ${fields}, p.${col}::text AS cursor_stamp, EXISTS(SELECT 1 FROM community_likes l WHERE l.post_id=p.id AND l.actor_hash=$1) AS liked FROM community_posts p WHERE ${filter}${afterClause} ORDER BY p.${col} DESC,p.id DESC LIMIT ${PAGE+1}`,params);
  const page=rows.slice(0,PAGE), last=page.at(-1);
  return {data:page.map(row=>dto(row,admin)),nextCursor:rows.length>PAGE&&last?Buffer.from(JSON.stringify([last.cursor_stamp,last.id])).toString("base64url"):null};
}

/** Media authorization does not need reaction/report counts. */
export async function findStatus(id:string){return (await communityQuery<{status:CommunityStatus}>("SELECT status FROM community_posts WHERE id=$1",[id]))[0]?.status??null;}
