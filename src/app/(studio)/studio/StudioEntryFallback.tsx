import { KittyLoader } from "@/components/ui/KittyLoader";

export function StudioEntryFallback() {
  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center bg-[var(--kb-surface-studio)] px-6 text-center">
      <KittyLoader
        variant="card"
        expression="camera"
        label="Đang chuẩn bị buồng chụp"
        description="Kitty đang bật đèn và xếp khung ảnh cho bạn..."
      />
    </div>
  );
}
