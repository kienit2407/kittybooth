"use client";

import { KittyLoader } from "@/components/ui/KittyLoader";

export function StudioEditorEntryFallback() {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-[var(--kb-paper)]">
      <KittyLoader
        variant="card"
        expression="camera"
        label="Đang mở trình chỉnh sửa"
      />
    </div>
  );
}
