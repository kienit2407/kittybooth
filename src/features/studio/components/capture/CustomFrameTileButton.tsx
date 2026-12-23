"use client";

import { useRef, useState } from "react";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import { createLocalCustomFrame } from "../../core/custom-frame-loader";
import type { StudioFrame } from "../../core/studio-types";

interface CustomFrameTileButtonProps {
  onSelectFrame: (frame: StudioFrame) => void;
  className?: string;
}

/**
 * Native grid item tile (+) allowing users to load their own private PNG frame
 * directly in the browser for shooting/editing (never uploaded to server).
 */
export function CustomFrameTileButton({
  onSelectFrame,
  className,
}: CustomFrameTileButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    try {
      const frame = await createLocalCustomFrame(file);
      onSelectFrame(frame);
      kittyToast.success({
        id: "custom-frame-loaded",
        title: `Đã áp khung riêng "${frame.name}"`,
        description: `Nhận diện ${frame.slotCount} ô ảnh · Chỉ dùng trên máy bạn.`,
      });
    } catch (err) {
      kittyToast.error({
        id: "custom-frame-error",
        title: "Không thể nạp khung riêng",
        description:
          err instanceof Error ? err.message : "Vui lòng chọn file PNG hợp lệ.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png"
        hidden
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          void handleFileChange(file);
        }}
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-strawberry)]/65 bg-[var(--kb-strawberry-soft)]/30 p-1.5 text-left transition-all hover:border-[var(--kb-strawberry)] hover:bg-[var(--kb-strawberry-soft)]/55 active:scale-98 disabled:opacity-55",
          className,
        )}
      >
        <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-[var(--kb-radius-control)] bg-[var(--kb-surface-card)]/75 p-2 text-center">
          <span className="flex size-10 items-center justify-center rounded-full border border-[var(--kb-strawberry)]/35 bg-[var(--kb-strawberry-soft)] text-[var(--kb-strawberry-deep)] transition-transform duration-200 group-hover:scale-110">
            <AddItemIcon className="size-5" />
          </span>
          <span className="text-[11px] leading-tight font-black text-[var(--kb-strawberry-deep)]">
            {loading ? "Đang đọc..." : "Tải khung riêng"}
          </span>
        </div>
        <p className="mt-1.5 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
          Khung của bạn
        </p>
        <p className="text-[10px] font-bold text-[var(--kb-ink-soft)]">
          File .PNG riêng tư
        </p>
      </button>
    </>
  );
}
