"use client";

import { useEffect, useState } from "react";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyButton } from "@/components/ui/KittyButton";
import type { GalleryCaptureRecord } from "../../../core/gallery-db";

export function StackImportedPhotoDialog({ record, onClose }: { record: GalleryCaptureRecord | null; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!record) { setUrl(null); return; }
    const next = URL.createObjectURL(record.imageBlob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [record]);
  return <KittyDialog open={Boolean(record)} onOpenChange={open => { if (!open) onClose(); }}
    title={record?.frameName ?? "Ảnh riêng"} description="Ảnh riêng lưu trên thiết bị này." headerTheme="peach">
    {record && url && <div className="grid justify-items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={record.frameName} className="max-h-[57dvh] max-w-full rounded-[var(--kb-radius-tile)] object-contain shadow-[var(--kb-print-shadow)]" />
      <KittyButton onClick={() => { void import("../../../core/export-engine").then(({ triggerBlobDownload }) => triggerBlobDownload(record.imageBlob, record.filename)); }}>Tải ảnh</KittyButton>
    </div>}
  </KittyDialog>;
}
