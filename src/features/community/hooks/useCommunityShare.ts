"use client";
import { useEffect,useRef,useState } from "react";
import { compressCommunityExport } from "../core/compression";
import { newOwner,uploadCommunityImage } from "../core/client";
import type { CommunityOwnerEntry,CommunityPost } from "../core/types";
export function useCommunityShare(source:Blob|null){
  const [preview,setPreview]=useState<string|null>(null);const [nickname,setNickname]=useState("");const [anonymous,setAnonymous]=useState(true);
  const [consent,setConsent]=useState(false);const [stage,setStage]=useState<"idle"|"compressing"|"sending"|"done">("idle");
  const [error,setError]=useState<string|null>(null);const [receipt,setReceipt]=useState<CommunityPost|null>(null);
  const reservation=useRef<CommunityOwnerEntry|null>(null),encoded=useRef<Blob|null>(null),lock=useRef(false),generation=useRef(0);
  useEffect(()=>{generation.current++;reservation.current=null;encoded.current=null;setStage("idle");setError(null);setReceipt(null);setConsent(false);setAnonymous(true);setNickname("");
    if(!source){setPreview(null);return;}const url=URL.createObjectURL(source);setPreview(url);return ()=>URL.revokeObjectURL(url);},[source]);
  async function submit(){if(!source||lock.current||!consent||receipt)return;const name=anonymous?null:nickname.trim();if(!anonymous&&!name){setError("Nhập biệt danh hoặc chọn Ẩn danh.");return;}
    lock.current=true;const current=generation.current;setError(null);
    try{setStage("compressing");const next=encoded.current??await compressCommunityExport(source);
      if(generation.current!==current)return;
      encoded.current=next;
      reservation.current??=newOwner(name); // same id/token after ambiguous response or same-form retry
      setStage("sending");const data=await uploadCommunityImage(encoded.current,reservation.current);
      if(generation.current===current){setReceipt(data);setStage("done");}
    }catch(e){if(generation.current===current){setStage("idle");setError(e instanceof Error?e.message:"Chưa gửi được ảnh. Vui lòng thử lại.");}}
    finally{lock.current=false;}
  }
  const locked=stage==="compressing"||stage==="sending";
  return {preview,nickname,setNickname,anonymous,setAnonymous,consent,setConsent,stage,error,receipt,locked,submit,reserved:Boolean(reservation.current)};
}
