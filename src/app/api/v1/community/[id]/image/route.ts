import type { NextRequest } from "next/server";
import { communityResponse,imageResponse } from "@/lib/community/response";
import { assertId,findStatus } from "@/lib/community/posts";
import { CommunityError } from "@/lib/community/image";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}) { return communityResponse(async()=>{
  const {id}=await params;assertId(id);const status=await findStatus(id);
  if(status!=="published")throw new CommunityError(404,"Ảnh chưa công khai hoặc đã được gỡ.");
  return imageResponse(id,request.nextUrl.searchParams.get("thumb")==="1");
}); }
