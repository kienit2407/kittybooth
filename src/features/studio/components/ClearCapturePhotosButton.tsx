"use client";

import { useState } from "react";
import { DeleteAllShotsIcon } from "@/components/icons/DeleteAllShotsIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { kittyToast } from "@/components/ui/KittyToast";
import { useStudioStore } from "../hooks/useStudioStore";

export function ClearCapturePhotosButton({ disabled = false, nested = false }: { disabled?: boolean; nested?: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const count = useStudioStore(s => s.shots.length);
  if (!count) return null;

  function clear() {
    const store = useStudioStore.getState();
    const shots = [...store.shots];
    // Only photos in this capture session; preserve recorded video, frame, and gallery.
    for (const shot of shots) store.removeShot(shot.id);
    store.setRetakeSlotIndex(null);
    setConfirm(false);
    kittyToast.info({ title: `Đã xóa ${shots.length} ảnh trong buồng chụp` });
  }

  return (
    <>
      <KittyButton variant="dangerOutline" size="sm" className="shrink-0 whitespace-nowrap px-2.5 text-xs"
        aria-label="Xóa tất cả ảnh" disabled={disabled}
        leftIcon={<DeleteAllShotsIcon className="size-4" />} onClick={() => setConfirm(true)}>
        Xóa hết
      </KittyButton>
      <KittyDialog open={confirm} onOpenChange={setConfirm} nested={nested} title={`Xóa tất cả ${count} ảnh?`}
        description="Chỉ xóa ảnh trong buồng chụp hiện tại." headerTheme="peach" mascotExpression="oops"
        footer={<>
          <KittyButton variant="neutral" size="sm" onClick={() => setConfirm(false)}>Giữ lại</KittyButton>
          <KittyButton variant="danger" size="sm" onClick={clear} disabled={disabled}>Xóa tất cả ({count})</KittyButton>
        </>}>
        <p className="text-sm font-semibold text-[var(--kb-ink-soft)]">Ảnh đã lưu trong thư viện, video và khung đã chọn không bị ảnh hưởng.</p>
      </KittyDialog>
    </>
  );
}
