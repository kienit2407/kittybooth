import type { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { communityResponse,json } from "@/lib/community/response";
import { assertId,dto,findPost } from "@/lib/community/posts";
import { communityQuery } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/image";
import { deleteCommunityImages } from "@/lib/community/storage";
export const dynamic="force-dynamic";
export const runtime="nodejs";
type Context={params:Promise<{id:string}>};
export async function GET(request:NextRequest,{params}:Context) {
  const auth=await requireAdminSession(request);if(!auth.ok)return auth.response;
  return communityResponse(async()=>{ const {id}=await params;assertId(id);const row=await findPost(id);if(!row)throw new CommunityError(404,"Không tìm thấy ảnh.");
    const reports=await communityQuery<{reason:string;count:number}>("SELECT reason,count(*)::int AS count FROM community_reports WHERE post_id=$1 GROUP BY reason",[id]);
    return json({data:dto(row,true),reports}); });
}
export async function PATCH(request:NextRequest,{params}:Context) {
  const auth=await requireAdminSession(request);if(!auth.ok)return auth.response;
  return communityResponse(async()=>{
    const {id}=await params;assertId(id);const body=await request.json().catch(()=>null);const row=await findPost(id);
    if(!row)throw new CommunityError(404,"Không tìm thấy ảnh.");
    if(body?.action==="approve") {
      if(row.status!=="pending"&&row.status!=="published")throw new CommunityError(409,"Chỉ duyệt được ảnh đang chờ.");
      await communityQuery("UPDATE community_posts SET status='published',published_at=now(),moderated_at=now() WHERE id=$1 AND status='pending'",[id]);
    } else if(body?.action==="reject") {
      if(row.status!=="pending"&&row.status!=="rejected")throw new CommunityError(409,"Ảnh không còn chờ duyệt.");
      await communityQuery("UPDATE community_posts SET status='rejected',moderated_at=now() WHERE id=$1 AND status='pending'",[id]);
      const current=await findPost(id);if(current?.status!=="rejected")throw new CommunityError(409,"Trạng thái đã thay đổi. Tải lại danh sách.");
      await deleteCommunityImages(id);
    } else if(body?.action==="remove") {
      if(row.status!=="published"&&row.status!=="removed")throw new CommunityError(409,"Ảnh không còn công khai.");
      await communityQuery("UPDATE community_posts SET status='removed',moderated_at=now() WHERE id=$1 AND status='published'",[id]);
      await deleteCommunityImages(id);
    } else throw new CommunityError(400,"Thao tác không hợp lệ.");
    const updated=await findPost(id);if(!updated)throw new CommunityError(404,"Không tìm thấy ảnh.");
    if(body?.action==="approve"&&updated.status!=="published")throw new CommunityError(409,"Trạng thái đã thay đổi. Tải lại danh sách.");
    return json({data:dto(updated,true)});
  });
}
