"use client";

import Link from "next/link";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { MobileStudioShell } from "../mobile/MobileStudioShell";

interface DesktopCapturePreviewProps {
  initialFrameId?: number | null;
}

export function DesktopCapturePreview({
  initialFrameId,
}: DesktopCapturePreviewProps) {
  return (
    <div className="flex min-h-dvh w-full items-center justify-center gap-10 bg-[var(--kb-paper)] p-6">
      <div className="max-w-sm space-y-4">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3.5 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)]"
        >
          <ReturnHomeIcon className="h-4 w-4" />
          <span>Về trang chủ</span>
        </Link>

        <KittyMascot expression="camera" size={96} />

        <h1 className="text-2xl font-black text-[var(--kb-ink-deep)]">
          KittyBooth Studio (Capture + Editor Mobile)
        </h1>
        <p className="text-sm font-bold text-[var(--kb-ink-soft)]">
          Bố cục Desktop 3 cột chuyên biệt sẽ triển khai ở Phase 7. Hiện tại bạn
          có thể trải nghiệm đầy đủ Buồng chụp &amp; Trình chỉnh sửa Mobile ngay
          trong khung xem bên phải hoặc mở trên điện thoại.
        </p>
      </div>

      <div className="h-[min(844px,92dvh)] w-[390px] shrink-0 overflow-hidden rounded-[34px] border-[6px] border-[var(--kb-ink-deep)] bg-[var(--kb-surface-studio)] shadow-[0_24px_60px_-20px_rgba(35,25,22,0.4)]">
        <MobileStudioShell initialFrameId={initialFrameId} />
      </div>
    </div>
  );
}
