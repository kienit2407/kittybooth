import { NextResponse } from "next/server";
import { CommunityError } from "./image";
import { getCommunityImage } from "./storage";
export const noStore = {"Cache-Control":"private, no-store", "X-Content-Type-Options":"nosniff"};
export function json(data:unknown,status=200) { return NextResponse.json(data,{status,headers:noStore}); }
export async function communityResponse(fn:()=>Promise<Response>):Promise<Response> {
  try {return await fn();} catch(err) {
    if(err instanceof CommunityError) return json({message:err.message},err.status);
    // Never log incoming image bytes, raw IP, token or customer nickname.
    console.error("[community] request failed",err instanceof Error?err.name:"UnknownError");
    return json({message:"Chưa kết nối được cộng đồng. Vui lòng thử lại."},503);
  }
}
export async function imageResponse(id:string,thumb:boolean) {
  const bytes=await getCommunityImage(id,thumb);
  if(!bytes) throw new CommunityError(404,"Không tìm thấy ảnh.");
  return new Response(Uint8Array.from(bytes).buffer,{headers:{...noStore,"Content-Type":"image/webp","Content-Disposition":"inline","Content-Security-Policy":"default-src 'none'; sandbox"}});
}
