"use client";
import {useState} from "react";
import {KittyButton} from "@/components/ui/KittyButton";
import {CommunityPublishIcon} from "@/components/icons/CommunityPublishIcon";
import {CommunityShareDialog} from "./CommunityShareDialog";
export function CommunityShareButton({source,disabled=false}:{source:Blob|null;disabled?:boolean}){const [open,setOpen]=useState(false);return <><KittyButton variant="butter" disabled={disabled||!source} leftIcon={<CommunityPublishIcon className="size-6"/>} onClick={()=>setOpen(true)} className="w-full">Chia sẻ lên cộng đồng</KittyButton>{source&&<CommunityShareDialog source={source} open={open} onOpenChange={setOpen}/>}</>}
