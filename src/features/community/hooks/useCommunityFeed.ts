"use client";
import { useCallback,useEffect,useRef,useState } from "react";
import { getFeed,getPost,setPostLike } from "../core/client";
import type { CommunityPost } from "../core/types";
import { kittyToast } from "@/components/ui/KittyToast";
let cached:{data:CommunityPost[];cursor:string|null;time:number}|null=null;
export function useCommunityFeed(){
  const [posts,setPosts]=useState<CommunityPost[]>(()=>cached?.data??[]);const [cursor,setCursor]=useState<string|null>(()=>cached?.cursor??null);
  const [loading,setLoading]=useState(!cached);const [moreLoading,setMoreLoading]=useState(false);const [error,setError]=useState<string|null>(null);const [lastUpdated,setLastUpdated]=useState(cached?.time??null);
  const busy=useRef(false),generation=useRef(0),abort=useRef<AbortController|null>(null),likes=useRef(new Set<string>());const [liking,setLiking]=useState<string[]>([]);
  const load=useCallback(async(next:string|null=null)=>{if(busy.current)return;busy.current=true;const current=++generation.current;const controller=new AbortController();abort.current=controller;
    setError(null);if(next)setMoreLoading(true);else setLoading(true);
    try{const page=await getFeed(next,controller.signal);if(generation.current!==current)return;const time=Date.now();
      setPosts(old=>{const merged=next?[...old,...page.data.filter(p=>!old.some(x=>x.id===p.id))]:page.data;cached={data:merged,cursor:page.nextCursor,time};return merged;});setCursor(page.nextCursor);setLastUpdated(time);
    }catch(err){if(!controller.signal.aborted&&generation.current===current)setError(err instanceof Error?err.message:"Không tải được ảnh.");}
    finally{if(generation.current===current){setLoading(false);setMoreLoading(false);busy.current=false;}}
  },[]);
  const cancel=useCallback(()=>{generation.current++;abort.current?.abort();busy.current=false;},[]);
  useEffect(()=>{void load();return cancel;},[load,cancel]);
  useEffect(()=>{const online=()=>void load();window.addEventListener("online",online);return()=>window.removeEventListener("online",online);},[load]);
  function patch(post:CommunityPost){setPosts(old=>{const next=old.map(p=>p.id===post.id?post:p);if(cached)cached={...cached,data:next};return next;});}
  async function toggleLike(post:CommunityPost){if(likes.current.has(post.id))return null;likes.current.add(post.id);setLiking([...likes.current]);const optimistic={...post,liked:!post.liked,likes:Math.max(0,post.likes+(post.liked?-1:1))};patch(optimistic);
    try{const saved=await setPostLike(post.id,optimistic.liked);patch(saved);return saved;}catch(err){patch(post);kittyToast.error({id:"community-like",title:"Chưa thả tim được",description:err instanceof Error?err.message:"Vui lòng thử lại."});return post;}
    finally{likes.current.delete(post.id);setLiking([...likes.current]);}}
  async function refreshPost(id:string){const row=await getPost(id);patch(row);return row;}
  return {posts,cursor,loading,moreLoading,error,lastUpdated,liking,load,toggleLike,refreshPost};
}
