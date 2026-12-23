"use client";

import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";

interface FrameSizeGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FRAME_SPECS = [
  {
    id: "1×4",
    title: "Dải dọc 1×4 (4 ô)",
    size: "600 × 1800 px",
    ratio: "Tỉ lệ 1 : 3 (hoặc 1200 × 3600 px nét 2×)",
    tip: "4 ô ảnh xếp dọc 1 cột, chừa lề dưới cho logo hoặc chữ ký của bạn.",
  },
  {
    id: "2×2",
    title: "Lưới 2×2 (4 ô)",
    size: "1200 × 1800 px",
    ratio: "Tỉ lệ 2 : 3 (khổ bưu thiếp 4×6 inch)",
    tip: "2 cột × 2 hàng, phù hợp khung đôi, khung Idol hoặc phong cách tạp chí.",
  },
  {
    id: "2×3",
    title: "Lưới lớn 2×3 (6 ô)",
    size: "1200 × 1800 px",
    ratio: "Tỉ lệ 2 : 3 (6 ô ảnh đều nhau)",
    tip: "2 cột × 3 hàng, thích hợp nhóm bạn hoặc dải ảnh kể chuyện.",
  },
] as const;

export function FrameSizeGuideDialog({
  open,
  onOpenChange,
}: FrameSizeGuideDialogProps) {
  return (
    <KittyDialog
      open={open}
      onOpenChange={onOpenChange}
      nested
      headerTheme="butter"
      title="Hướng dẫn kích thước & xuất file khung."
      description="Thiết kế đúng chuẩn để khung của bạn lên ảnh sắc nét và được duyệt nhanh nhất."
      className="w-[min(560px,calc(100vw-32px))]"
      footer={
        <KittyButton variant="primary" size="sm" onClick={() => onOpenChange(false)}>
          Đã hiểu, quay lại tải khung
        </KittyButton>
      }
    >
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 gap-2.5">
          {FRAME_SPECS.map((spec) => (
            <div
              key={spec.id}
              className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--kb-ink-deep)]">
                  {spec.title}
                </span>
                <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-ink-deep)]">
                  {spec.size}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] font-bold text-[var(--kb-strawberry-deep)]">
                {spec.ratio}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--kb-ink-soft)]">
                {spec.tip}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-strawberry)]/30 bg-[var(--kb-strawberry-soft)]/45 p-3">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Lưu ý quan trọng khi xuất file:
          </p>
          <ul className="list-disc space-y-1 pl-4 text-xs font-semibold text-[var(--kb-ink)]">
            <li>
              Bắt buộc xuất định dạng <strong>.PNG</strong> (tối đa 10MB).
            </li>
            <li>
              Phần ô chứa ảnh chụp phải <strong>đục rỗng trong suốt (transparent)</strong> để ảnh người chụp hiện ra bên dưới.
            </li>
            <li>
              Bạn có thể vẽ thêm sticker/nhân vật hơi tràn nhẹ vào mép ô ảnh để tạo hiệu ứng 3D cực xinh.
            </li>
          </ul>
        </div>
      </div>
    </KittyDialog>
  );
}
