import type { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { communityResponse,imageResponse } from "@/lib/community/response";
import { assertId,findStatus } from "@/lib/community/posts";
import { CommunityError } from "@/lib/community/image";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const auth=await requireAdminSession(request);if(!auth.ok)return auth.response;
  return communityResponse(async()=>{const {id}=await params;assertId(id);const status=await findStatus(id);if(!status||!["pending","published"].includes(status))throw new CommunityError(404,"Ảnh không còn khả dụng.");return imageResponse(id,request.nextUrl.searchParams.get("thumb")==="1");});
}
