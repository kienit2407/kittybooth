"use client";

import { KittyDialog } from "@/components/ui/KittyDialog";
import { KittyDropzone } from "@/components/ui/KittyDropzone";
import type { useStackBackdrop } from "../../../hooks/useStackBackdrop";
import type { StackBackdrop } from "../../../core/stack/stack-state";

const presets: { value: StackBackdrop; label: string }[] = [
  { value: "cork", label: "Bảng giấy" }, { value: "gingham", label: "Caro dâu" },
  { value: "sky", label: "Bầu trời" }, { value: "lavender", label: "Tím kẹo" },
];

export function StackBackdropPicker({ open, onOpenChange, state }: {
  open: boolean; onOpenChange: (open: boolean) => void; state: ReturnType<typeof useStackBackdrop>;
}) {
  return <KittyDialog open={open} onOpenChange={onOpenChange} title="Chọn nền kỷ niệm"
    description="Ảnh nền được lưu riêng trên thiết bị này." headerTheme="peach">
    <div className="grid grid-cols-2 gap-3">
      {presets.map(({ value, label }) => <button key={value} type="button"
        aria-pressed={state.backdrop === value} onClick={() => state.choose(value)}
        className="stack-swatch min-h-22" data-backdrop={value}>
        <span>{label}</span>
      </button>)}
      {state.url && <button type="button" aria-pressed={state.backdrop === "custom"}
        onClick={() => state.choose("custom")} className="stack-swatch min-h-22"
        style={{ backgroundImage: `url("${state.url}")`, backgroundSize: "cover" }}>
        <span>Ảnh của bạn</span>
      </button>}
    </div>
    <div className="mt-4">
      <KittyDropzone accept="image/png,image/jpeg,image/webp,image/avif,image/heic,image/heif"
        label="Tải ảnh nền riêng" hint="JPG, PNG, WebP · tối đa 20 MB"
        uploading={state.loading} busyLabel="Đang xử lý ảnh trên máy..."
        error={state.error || null} onFileSelected={file => void state.upload(file)} />
    </div>
  </KittyDialog>;
}
