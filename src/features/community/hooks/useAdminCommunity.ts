"use client";
import { useCallback,useEffect,useRef,useState } from "react";
import { adminFetchJson } from "@/features/admin/core/api-client";
import type { CommunityFeed,CommunityPost } from "../core/types";
export type ModerationFilter="pending"|"published"|"reported"|"rejected"|"removed";
export type ModerationAction="approve"|"reject"|"remove";
export function useAdminCommunity(){
  const [filter,setFilter]=useState<ModerationFilter>("pending"),[posts,setPosts]=useState<CommunityPost[]>([]),[cursor,setCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false);
  const generation=useRef(0),lock=useRef(false);
  const load=useCallback(async(next?:string|null)=>{const current=++generation.current;setLoading(true);setError(null);
    try{const result=await adminFetchJson<CommunityFeed>(`/api/v1/admin/community?status=${filter}${next?`&cursor=${encodeURIComponent(next)}`:""}`);if(current!==generation.current)return;setPosts(old=>next?[...old,...result.data.filter(p=>!old.some(x=>x.id===p.id))]:result.data);setCursor(result.nextCursor);}
    catch(e){if(current===generation.current)setError(e instanceof Error?e.message:"Không tải được ảnh.");}
    finally{if(current===generation.current)setLoading(false);}},[filter]);
  const invalidate=useCallback(()=>{generation.current++;},[]);
  useEffect(()=>{setPosts([]);setCursor(null);void load();return invalidate;},[load,invalidate]);
  async function moderate(post:CommunityPost,action:ModerationAction){if(lock.current)return false;lock.current=true;setBusy(true);try{await adminFetchJson(`/api/v1/admin/community/${post.id}`,{method:"PATCH",body:JSON.stringify({action})});await load();return true;}catch(e){setError(e instanceof Error?e.message:"Chưa lưu được quyết định.");return false;}finally{lock.current=false;setBusy(false);}}
  const reports=useCallback(async(id:string)=>adminFetchJson<{reports:{reason:string;count:number}[]}>(`/api/v1/admin/community/${id}`),[]);
  return {filter,setFilter,posts,cursor,loading,error,load,busy,moderate,reports};
}
