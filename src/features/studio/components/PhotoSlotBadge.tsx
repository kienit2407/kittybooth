import { PhotoSlotBadgeIcon } from "@/components/icons/PhotoSlotBadgeIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { cn } from "@/lib/utils";

export function PhotoSlotBadge({ index, className, uploaded = false, active = false }: {
  index: number;
  className?: string;
  uploaded?: boolean;
  active?: boolean;
}) {
  return (
    <span
      data-photo-slot-badge={index + 1}
      title={uploaded ? `Ô ${index + 1} · Ảnh tải lên` : `Ảnh ${index + 1}`}
      className={cn(
        "kb-tabular pointer-events-none inline-flex shrink-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[10px] leading-none font-black shadow-[0_1px_0_var(--kb-ink-line-strong)]",
        active ? "border-[var(--kb-butter-deep)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)]" : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-strawberry-deep)]",
        className,
      )}
    >
      {uploaded ? <UploadSlotPhotoIcon className="size-3 shrink-0" /> : <PhotoSlotBadgeIcon />}
      <span>{index + 1}</span>
    </span>
  );
}
