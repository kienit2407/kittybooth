"use client";
/* eslint-disable @next/next/no-img-element -- Direct authorized no-store media and local Blob URLs must not be cached by an image optimizer. */
import { CommunityLikeIcon } from "@/components/icons/CommunityLikeIcon";
import { CommunityShareLinkIcon } from "@/components/icons/CommunityShareLinkIcon";
import { SkeletonImage } from "@/components/ui/SkeletonImage";
import type { CommunityPost } from "../core/types";
export function CommunityCard({post,busy,onOpen,onLike,onShare}:{post:CommunityPost;busy:boolean;onOpen:()=>void;onLike:()=>void;onShare:()=>void}){
  return <article className="community-card kb-photo-card-hover group relative min-w-0 rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2 shadow-[var(--kb-shadow-btn-neutral)] md:p-3">
    <button type="button" aria-label={`Xem ảnh của ${post.nickname??"Ẩn danh"}`} onClick={onOpen} className="relative block w-full cursor-zoom-in overflow-hidden rounded-[var(--kb-radius-control)] bg-[var(--kb-paper-grid)]" style={{aspectRatio:`${post.width}/${post.height}`}}>
      <SkeletonImage src={`/api/v1/community/${post.id}/image?thumb=1`} alt={`Ảnh photobooth của ${post.nickname??"Ẩn danh"}`} width={post.width} height={post.height} loading="lazy" className="absolute inset-0 h-full w-full object-contain"/>
    </button>
    <div className="mt-2 min-w-0 px-0.5"><p className="truncate text-xs font-extrabold text-[var(--kb-ink-deep)] md:text-sm">{post.nickname??"Ẩn danh"}</p><p className="text-[10px] font-semibold text-[var(--kb-ink-soft)]">{new Intl.DateTimeFormat("vi-VN",{day:"numeric",month:"short"}).format(new Date(post.publishedAt??post.createdAt))}</p></div>
    <div className="mt-1 flex items-center justify-between gap-1"><button type="button" aria-label={post.liked?"Bỏ tim":"Thả tim"} aria-pressed={post.liked} disabled={busy} onClick={onLike} className={`flex min-h-11 min-w-11 items-center gap-1 rounded-full px-1.5 font-extrabold transition-colors hover:bg-[var(--kb-strawberry-soft)] ${post.liked?"text-[var(--kb-strawberry-deep)]":"text-[var(--kb-ink-soft)]"}`}><CommunityLikeIcon active={post.liked} className="size-[19px]"/><span className="kb-tabular text-xs">{post.likes}</span></button><button type="button" aria-label="Chia sẻ đường dẫn ảnh" onClick={onShare} className="grid min-h-11 min-w-11 place-items-center rounded-full text-[var(--kb-ink-soft)] hover:bg-[var(--kb-paper-grid)]"><CommunityShareLinkIcon className="size-5"/></button></div>
  </article>;
}
