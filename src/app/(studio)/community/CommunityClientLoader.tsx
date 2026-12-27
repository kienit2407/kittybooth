"use client";
import dynamic from "next/dynamic";
const Community=dynamic(()=>import("@/features/community/components/CommunityPage"),{ssr:false,loading:()=> <main className="mx-auto max-w-[1320px] px-4 py-8"><div className="kb-skeleton h-48 rounded-3xl"/><div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">{Array.from({length:8},(_,i)=><div key={i} className="kb-skeleton aspect-[3/4] rounded-2xl"/>)}</div></main>});
export default Community;
