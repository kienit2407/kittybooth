import type { NextRequest } from "next/server";
import { communityResponse,json } from "@/lib/community/response";
import { actorHash,checkRate,matchesOwner,reasonSchema } from "@/lib/community/security";
import { assertId,dto,findPost,verifyOwn } from "@/lib/community/posts";
import { communityQuery } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/image";
import { deleteCommunityImages } from "@/lib/community/storage";
export const dynamic="force-dynamic";
export const runtime="nodejs";
type Context={params:Promise<{id:string}>};
export async function GET(request:NextRequest,{params}:Context) { return communityResponse(async()=>{
  const {id}=await params;assertId(id);
  const row=await findPost(id,request.headers.has("x-kb-actor")?actorHash(request):"");
  if(!row || (row.status!=="published" && !matchesOwner(row.owner_hash,request.headers.get("x-kb-owner")))) throw new CommunityError(404,"Ảnh chưa công khai hoặc đã được gỡ.");
  return json({data:dto(row)});
}); }
export async function PATCH(request:NextRequest,{params}:Context) { return communityResponse(async()=>{
  const {id}=await params;assertId(id);
  const actor=actorHash(request);const body=await request.json().catch(()=>null);
  const row=await findPost(id,actor); if(!row||row.status!=="published") throw new CommunityError(404,"Ảnh chưa công khai hoặc đã được gỡ.");
  if(body?.action==="like" && typeof body.liked==="boolean") {
    await checkRate(request,"like",120,3600);
    if(body.liked) await communityQuery("INSERT INTO community_likes(post_id,actor_hash) SELECT id,$2 FROM community_posts WHERE id=$1 AND status='published' ON CONFLICT DO NOTHING",[id,actor]);
    else await communityQuery("DELETE FROM community_likes WHERE post_id=$1 AND actor_hash=$2",[id,actor]);
    const updated=await findPost(id,actor);if(!updated||updated.status!=="published")throw new CommunityError(404,"Ảnh đã được gỡ.");
    return json({data:dto(updated)});
  }
  if(body?.action==="report") {
    const reason=reasonSchema.safeParse(body.reason);if(!reason.success)throw new CommunityError(400,"Hãy chọn lý do báo cáo.");
    await checkRate(request,"report",20,3600);
    await communityQuery("INSERT INTO community_reports(post_id,actor_hash,reason) SELECT id,$2,$3 FROM community_posts WHERE id=$1 AND status='published' ON CONFLICT DO NOTHING",[id,actor,reason.data]);
    return json({ok:true});
  }
  throw new CommunityError(400,"Thao tác không hợp lệ.");
}); }
export async function DELETE(request:NextRequest,{params}:Context) { return communityResponse(async()=>{
  const {id}=await params;assertId(id);
  const row=verifyOwn(await findPost(id),request.headers.get("x-kb-owner"));
  if(row.status==="uploading")throw new CommunityError(409,"Ảnh đang được gửi. Vui lòng thử lại sau.");
  await checkRate(request,"delete",30,3600);
  await communityQuery("UPDATE community_posts SET status='removed',moderated_at=now() WHERE id=$1",[id]);
  // Hide first. If storage deletion fails, return retryable error; same token remains valid.
  await deleteCommunityImages(id);
  return json({ok:true});
}); }
