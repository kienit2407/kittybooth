"use client";
/* eslint-disable @next/next/no-img-element -- Direct authorized no-store media and local Blob URLs must not be cached by an image optimizer. */
import Link from "next/link";
import {useEffect} from "react";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { CommunityPublishIcon } from "@/components/icons/CommunityPublishIcon";
import { useCommunityShare } from "../hooks/useCommunityShare";
export function CommunityShareDialog({open,onOpenChange,source}:{open:boolean;onOpenChange:(value:boolean)=>void;source:Blob|null}){
  const state=useCommunityShare(source);
  const {receipt,reserved,setConsent}=state;
  useEffect(()=>{if(open&&!receipt&&!reserved)setConsent(false);},[open,receipt,reserved,setConsent]);
  const close=()=>{if(!state.locked)onOpenChange(false);};
  return <KittyDialog open={open} onOpenChange={v=>{if(!v)close();}} closeDisabled={state.locked} headerTheme="peach" mascotExpression="print"
    className="w-[min(480px,calc(100vw-32px))]" title={state.receipt?"Đã gửi ảnh!":"Bạn có muốn chia sẻ lên cộng đồng KittyBooth không?"}
    description={state.receipt?"Kitty sẽ kiểm duyệt trước khi ảnh xuất hiện.":"Gửi ảnh thành phẩm của bạn, không cần đăng nhập."}
    footer={state.receipt?<><KittyButton variant="neutral" onClick={close}>Đóng</KittyButton><Link className="inline-flex min-h-11 items-center rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-4 font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)]" href="/community">Xem cộng đồng</Link></>:<><KittyButton variant="neutral" disabled={state.locked} onClick={close}>Hủy</KittyButton><KittyButton loading={state.locked} disabled={!source||!state.consent||(!state.anonymous&&!state.nickname.trim())} leftIcon={<CommunityPublishIcon className="size-5"/>} onClick={()=>void state.submit()}> {state.stage==="compressing"?"Chuẩn bị ảnh…":state.stage==="sending"?"Đang gửi ảnh…":"Chia sẻ"}</KittyButton></>}>
    {state.receipt?<div className="grid justify-items-center gap-4 py-2 text-center"><KittyMascot expression="happy" size={84}/><p className="font-extrabold">{state.receipt.status==="published"?"Ảnh đã xuất hiện công khai.":"Ảnh của bạn đang chờ duyệt."}</p><p className="text-xs text-[var(--kb-ink-soft)]">Bạn có thể kiểm tra trạng thái và gỡ ảnh trong “Bài của mình” trên thiết bị này. Ảnh gốc vẫn nằm trong thư viện của bạn.</p></div>:<div className="grid gap-4">
      {state.preview&&<div className="flex justify-center rounded-[var(--kb-radius-card)] bg-[var(--kb-paper-grid)] p-3"><img src={state.preview} alt="Ảnh thành phẩm sẽ gửi" className="max-h-[24dvh] max-w-full rounded-lg object-contain shadow-[var(--kb-shadow-soft)]"/></div>}
      <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3"><div className="flex items-center justify-between gap-3"><div><p className="font-extrabold">Đăng ẩn danh</p><p className="text-xs text-[var(--kb-ink-soft)]">Không hiện tên trên bài ảnh.</p></div><KittySwitch checked={state.anonymous} disabled={state.locked||state.reserved} onCheckedChange={state.setAnonymous} ariaLabel="Đăng ẩn danh"/></div>
      {!state.anonymous&&<label className="mt-3 block text-xs font-extrabold">Biệt danh<input autoComplete="off" maxLength={40} className="mt-1.5 min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] px-3 text-base" value={state.nickname} disabled={state.locked||state.reserved} onChange={e=>state.setNickname(e.target.value)} placeholder="Tên bạn muốn mọi người thấy"/></label>}</div>
      <label className="flex items-start gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] p-3"><KittySwitch checked={state.consent} onCheckedChange={state.setConsent} disabled={state.locked} ariaLabel="Đồng ý đăng ảnh công khai"/><span className="text-xs leading-relaxed">Tôi đồng ý cho ảnh và biệt danh (nếu có) xuất hiện công khai sau khi được duyệt, và đã có sự đồng ý của những người trong ảnh. Tôi có thể gỡ bài bất cứ lúc nào trên thiết bị này.</span></label>
      {state.error&&<p role="alert" className="rounded-[var(--kb-radius-control)] bg-[var(--kb-danger-soft)] p-3 text-xs font-extrabold text-[var(--kb-danger-edge)]">{state.error}</p>}
    </div>}
  </KittyDialog>;
}
