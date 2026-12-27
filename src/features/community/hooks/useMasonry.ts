"use client";
import { useEffect,useRef,useState } from "react";
import type { CommunityPost } from "../core/types";
export function distributePosts(posts:CommunityPost[],columns:number,width:number){
  const buckets=Array.from({length:columns},()=>[] as CommunityPost[]), heights=Array(columns).fill(0) as number[];
  const cardWidth=Math.max(100,(width-(columns-1)*16)/columns);
  for(const post of posts){const dest=heights.indexOf(Math.min(...heights));buckets[dest]!.push(post);heights[dest]=heights[dest]!+cardWidth*post.height/post.width+85;}
  return buckets;
}
export function useMasonry(posts:CommunityPost[]){const ref=useRef<HTMLDivElement>(null);const [width,setWidth]=useState(320);
  useEffect(()=>{const el=ref.current;if(!el)return;const measure=()=>setWidth(Math.round(el.clientWidth));const observer=new ResizeObserver(measure);observer.observe(el);measure();return()=>observer.disconnect();},[]);
  const columns=width>=1160?5:width>=880?4:width>=580?3:2;
  return {ref,columns,buckets:distributePosts(posts,columns,width)};
}
