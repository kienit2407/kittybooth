import type { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { communityResponse,json } from "@/lib/community/response";
import { listPosts } from "@/lib/community/posts";
import { CommunityError } from "@/lib/community/image";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(request:NextRequest) {
  const auth=await requireAdminSession(request);if(!auth.ok)return auth.response;
  return communityResponse(async()=>{
    const status=request.nextUrl.searchParams.get("status")??"pending";
    if(status!=="pending"&&status!=="published"&&status!=="reported"&&status!=="rejected"&&status!=="removed")throw new CommunityError(400,"Trạng thái không hợp lệ.");
    return json(await listPosts(request.nextUrl.searchParams.get("cursor"),"",status,true));
  });
}
