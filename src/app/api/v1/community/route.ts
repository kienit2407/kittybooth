import type { NextRequest } from "next/server";
import { communityResponse,json } from "@/lib/community/response";
import { actorHash, checkRate, idSchema, matchesOwner, ownerHash, safeNickname, tokenSchema } from "@/lib/community/security";
import { dto, findPost, listPosts } from "@/lib/community/posts";
import { communityQuery } from "@/lib/community/db";
import { boundedImageBody, CommunityError, normalizeCommunityImage } from "@/lib/community/image";
import { deleteCommunityImages, putCommunityImage } from "@/lib/community/storage";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(request:NextRequest) {
  return communityResponse(async()=>json(await listPosts(request.nextUrl.searchParams.get("cursor"),request.headers.has("x-kb-actor")?actorHash(request):"")));
}
export async function POST(request:NextRequest) {
  return communityResponse(async()=>{
    const id=idSchema.safeParse(request.headers.get("x-kb-post-id"));
    const token=tokenSchema.safeParse(request.headers.get("x-kb-owner"));
    if(!id.success||!token.success||request.headers.get("x-kb-consent")!=="1") throw new CommunityError(400,"Hãy xác nhận đồng ý chia sẻ ảnh trước khi gửi.");
    const nickname=safeNickname(request.headers.get("x-kb-nickname"));
    const existing=await findPost(id.data);
    if(existing){
      if(!matchesOwner(existing.owner_hash,token.data)) throw new CommunityError(404,"Không tìm thấy ảnh.");
      if(existing.status!=="uploading") return json({data:dto(existing)});
      throw new CommunityError(409,"Ảnh đang được gửi. Vui lòng thử lại sau vài giây.");
    }
    await checkRate(request,"post",8,3600);
    const asset=await normalizeCommunityImage(await boundedImageBody(request));
    const inserted=await communityQuery<{id:string}>("INSERT INTO community_posts(id,nickname,owner_hash,width,height,status) VALUES($1,$2,$3,$4,$5,'uploading') ON CONFLICT(id) DO NOTHING RETURNING id",[id.data,nickname,ownerHash(token.data),asset.width,asset.height]);
    if(!inserted.length) throw new CommunityError(409,"Ảnh đang được gửi. Vui lòng thử lại sau vài giây.");
    try {
      await putCommunityImage(id.data,false,asset.data);
      await putCommunityImage(id.data,true,asset.thumb);
      await communityQuery("UPDATE community_posts SET status='pending' WHERE id=$1 AND status='uploading'",[id.data]);
    } catch(err) {
      // A DB timeout may happen after pending was committed. Never delete media until the DB confirms it is still unpublished/uploading.
      try {
        const current=await findPost(id.data);
        if(current?.status==="pending"||current?.status==="published")return json({data:dto(current)});
        if(current?.status==="uploading") {
          await deleteCommunityImages(id.data);
          await communityQuery("DELETE FROM community_posts WHERE id=$1 AND status='uploading'",[id.data]);
        }
      } catch { /* operator audit: leave reservation and media private when outcome is unknown */ }
      throw err;
    }
    const row=await findPost(id.data); if(!row) throw new CommunityError(503,"Chưa thể xác nhận ảnh đã gửi.");
    return json({data:dto(row)},201);
  });
}
