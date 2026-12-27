import type { CommunityFeed, CommunityOwnerEntry, CommunityPost, CommunityReportReason } from "./types";
const API="/api/v1/community", OWNERS="kb-community-owners-v1", ACTOR="kb-community-actor-v1";
export function randomToken(){return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
let transientActor:string|null=null;
function actor(){
  try {const old=localStorage.getItem(ACTOR);if(old&&/^[A-Za-z0-9_-]{43}$/.test(old))return old;const next=randomToken();localStorage.setItem(ACTOR,next);return next;}
  catch{return transientActor??=randomToken();}
}
async function request<T>(path:string, init:RequestInit={}):Promise<T>{
  const headers=new Headers(init.headers);headers.set("x-kb-actor",actor());
  const response=await fetch(`${API}${path}`,{...init,headers,cache:"no-store"});
  const result=await response.json().catch(()=>null);
  if(!response.ok)throw new Error(result?.message??"Chưa kết nối được cộng đồng. Vui lòng thử lại.");return result as T;
}
export function ownerEntries():CommunityOwnerEntry[]{try{const result=JSON.parse(localStorage.getItem(OWNERS)??"[]");return Array.isArray(result)?result.filter(x=>typeof x?.id==="string"&&typeof x?.token==="string"):[];}catch{return [];}}
export function saveOwner(entry:CommunityOwnerEntry){
  // Do not upload unless the private deletion capability can be retained on this device.
  try{const list=ownerEntries().filter(x=>x.id!==entry.id);localStorage.setItem(OWNERS,JSON.stringify([entry,...list]));}
  catch{throw new Error("Thiết bị không lưu được quyền gỡ ảnh. Hãy bật lưu trữ của trình duyệt rồi thử lại.");}
}
export function forgetOwner(id:string){try{localStorage.setItem(OWNERS,JSON.stringify(ownerEntries().filter(item=>item.id!==id)));}catch{/* retain entry, deletion was already confirmed */}}
export function newOwner(nickname:string|null):CommunityOwnerEntry{return {id:crypto.randomUUID(),token:randomToken(),nickname,createdAt:new Date().toISOString()};}
export async function uploadCommunityImage(blob:Blob,entry:CommunityOwnerEntry){
  saveOwner(entry);
  return (await request<{data:CommunityPost}>("",{method:"POST",headers:{"content-type":"image/webp","x-kb-post-id":entry.id,"x-kb-owner":entry.token,"x-kb-consent":"1","x-kb-nickname":encodeURIComponent(entry.nickname??"")},body:blob})).data;
}
export const getFeed=(cursor?:string|null,signal?:AbortSignal)=>request<CommunityFeed>(cursor?`?cursor=${encodeURIComponent(cursor)}`:"",{signal});
export const getPost=async(id:string,owner?:string,signal?:AbortSignal)=>(await request<{data:CommunityPost}>(`/${id}`,{signal,headers:owner?{"x-kb-owner":owner}:undefined})).data;
export const setPostLike=async(id:string,liked:boolean)=>(await request<{data:CommunityPost}>(`/${id}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({action:"like",liked})})).data;
export const reportPost=(id:string,reason:CommunityReportReason)=>request<{ok:boolean}>(`/${id}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({action:"report",reason})});
export const deleteOwnPost=(entry:CommunityOwnerEntry)=>request<{ok:boolean}>(`/${entry.id}`,{method:"DELETE",headers:{"x-kb-owner":entry.token}});
export async function shareCommunityLink(id:string){const url=new URL(`/community/${id}`,location.origin).href;if(navigator.share){try{await navigator.share({title:"Góc ảnh KittyBooth",url});return "shared" as const;}catch(e){if((e as Error).name==="AbortError")return "cancelled" as const;}}
  if(!navigator.clipboard?.writeText)throw new Error("Không thể sao chép tự động. Hãy dùng đường dẫn trong cửa sổ chi tiết.");await navigator.clipboard.writeText(url);return "copied" as const;}
