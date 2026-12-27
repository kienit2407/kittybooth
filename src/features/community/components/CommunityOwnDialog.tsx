"use client";
import { useEffect,useState } from "react";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { ownerEntries,getPost,deleteOwnPost,forgetOwner } from "../core/client";
import type { CommunityOwnerEntry,CommunityStatus } from "../core/types";
const labels:Record<CommunityStatus|string,string>={pending:"Chờ duyệt",published:"Đã công khai",rejected:"Không được duyệt",removed:"Đã gỡ",uploading:"Đang gửi",unknown:"Chưa xác nhận được"};
export function CommunityOwnDialog({open,onClose,onChanged}:{open:boolean;onClose:()=>void;onChanged:()=>void}){
  const [entries,setEntries]=useState<CommunityOwnerEntry[]>([]),[statuses,setStatuses]=useState<Record<string,string>>({}),[loading,setLoading]=useState(false),[busy,setBusy]=useState<string|null>(null),[confirm,setConfirm]=useState<CommunityOwnerEntry|null>(null);
  useEffect(()=>{if(!open)return;const rows=ownerEntries();setEntries(rows);setStatuses({});setLoading(true);let stale=false;
    void Promise.all(rows.map(async e=>{try{return [e.id,(await getPost(e.id,e.token)).status]}catch{return [e.id,"unknown"]}})).then(pairs=>{if(!stale){setStatuses(Object.fromEntries(pairs));setLoading(false);}});return()=>{stale=true;};},[open]);
  async function remove(){if(!confirm||busy)return;setBusy(confirm.id);try{await deleteOwnPost(confirm);forgetOwner(confirm.id);setEntries(old=>old.filter(e=>e.id!==confirm.id));setConfirm(null);onChanged();kittyToast.success({id:"community-own-delete",title:"Đã gỡ ảnh khỏi cộng đồng"});}catch(e){kittyToast.error({id:"community-own-delete",title:"Chưa gỡ ảnh được",description:e instanceof Error?e.message:"Vui lòng thử lại."});}finally{setBusy(null);}}
  return <KittyDialog open={open} onOpenChange={v=>{if(!v&&!busy){setConfirm(null);onClose();}}} closeDisabled={!!busy} title={confirm?"Gỡ ảnh khỏi cộng đồng?":"Bài của mình"} description={confirm?"Ảnh gốc trong thư viện không bị xóa.":"Quyền gỡ bài được lưu riêng trên thiết bị này."} className="w-[min(520px,calc(100vw-24px))]" footer={confirm?<><KittyButton variant="neutral" disabled={!!busy} onClick={()=>setConfirm(null)}>Hủy</KittyButton><KittyButton variant="danger" loading={!!busy} onClick={()=>void remove()}>Gỡ ảnh</KittyButton></>:<KittyButton variant="neutral" onClick={onClose}>Đóng</KittyButton>}>
    {confirm?<p>Bài ảnh sẽ không còn xuất hiện công khai. Thao tác này không thể hoàn tác.</p>:entries.length===0?<div className="py-8 text-center"><p className="font-extrabold">Bạn chưa chia sẻ ảnh nào.</p><p className="mt-2 text-xs text-[var(--kb-ink-soft)]">Sau khi chụp, chọn Chia sẻ lên cộng đồng để gửi ảnh đầu tiên.</p></div>:<div className="grid gap-2">{entries.map(e=><div key={e.id} className="flex min-w-0 items-center justify-between gap-3 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3"><div className="min-w-0"><p className="truncate font-extrabold">{e.nickname??"Ẩn danh"}</p><p className="text-xs text-[var(--kb-ink-soft)]">{new Date(e.createdAt).toLocaleString("vi-VN")} · {loading?"Đang kiểm tra…":labels[statuses[e.id]??"unknown"]}</p></div><KittyButton variant="dangerOutline" size="sm" onClick={()=>setConfirm(e)}>Gỡ</KittyButton></div>)}</div>}
  </KittyDialog>;
}
