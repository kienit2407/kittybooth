"use client";

import { CameraPermissionIcon } from "@/components/icons/CameraPermissionIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { CameraStatus } from "../../core/studio-types";

interface CameraPermissionGateProps {
  status: Exclude<CameraStatus, { kind: "ready" }>;
  onRequestCamera: () => void;
  onTriggerUpload: () => void;
}

export function CameraPermissionGate({
  status,
  onRequestCamera,
  onTriggerUpload,
}: CameraPermissionGateProps) {
  if (status.kind === "requesting") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 text-center">
        <KittyMascot expression="camera" size={96} />
        <p className="mt-3 text-base font-black text-[var(--kb-ink-deep)]">
          Đang mở ống kính KittyBooth...
        </p>
        <p className="mt-1 text-xs font-bold text-[var(--kb-ink-soft)]">
          Hãy nhấn &ldquo;Cho phép&rdquo; trên hộp thoại của trình duyệt nhé.
        </p>
      </div>
    );
  }

  if (status.kind === "paused-background") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 text-center">
        <KittyMascot expression="sleepy" size={96} />
        <h2 className="mt-3 text-base font-black text-[var(--kb-ink-deep)]">
          Camera đang tạm nghỉ
        </h2>
        <p className="mt-1 max-w-[260px] text-xs font-bold text-[var(--kb-ink-soft)]">
          KittyBooth đã tự ngắt máy ảnh khi bạn rời tab để bảo vệ quyền riêng tư.
        </p>
        <KittyButton
          variant="primary"
          size="sm"
          className="mt-4"
          leftIcon={<CameraPermissionIcon className="h-4 w-4" />}
          onClick={onRequestCamera}
        >
          Mở lại Camera
        </KittyButton>
      </div>
    );
  }

  if (status.kind === "pre-prompt") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 py-4 text-center">
        <KittyMascot expression="camera" size={98} />
        <span className="mt-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter-soft)] px-3 py-0.5 text-[11px] font-extrabold text-[var(--kb-ink-deep)]">
          Xử lý 100% trên máy • Riêng tư tuyệt đối
        </span>
        <h1 className="mt-2.5 text-lg leading-snug font-black text-[var(--kb-ink-deep)]">
          Cho phép mở Camera để vào buồng chụp
        </h1>
        <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed font-bold text-[var(--kb-ink-soft)]">
          Mèo Kitty cần quyền máy ảnh để hiện khung ngắm làm đẹp 60fps. Không có
          camera? Bạn vẫn có thể tải ảnh từ thư viện ngay!
        </p>

        <div className="mt-4 flex w-full max-w-[280px] flex-col gap-2.5">
          <KittyButton
            variant="primary"
            size="md"
            className="w-full"
            leftIcon={<CameraPermissionIcon className="h-4 w-4" />}
            onClick={onRequestCamera}
          >
            Bật Camera ngay
          </KittyButton>
          <KittyButton
            variant="neutral"
            size="sm"
            className="w-full"
            leftIcon={<UploadSlotPhotoIcon className="h-4 w-4" />}
            onClick={onTriggerUpload}
          >
            Tải ảnh từ thư viện (Mix Mode)
          </KittyButton>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-scroll-contain flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-[var(--kb-paper)] px-5 py-4 text-center">
      <KittyMascot expression="oops" size={86} />
      <h2 className="mt-2 text-base font-black text-[var(--kb-ink-deep)]">
        {status.title}
      </h2>
      <p className="mt-1 max-w-[280px] text-xs font-bold text-[var(--kb-ink-soft)]">
        {status.message}
      </p>

      <ol className="mt-3 w-full max-w-[290px] space-y-1.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 text-left text-[11px] leading-snug font-bold text-[var(--kb-ink)]">
        {status.recoverySteps.map((step, index) => (
          <li key={step} className="flex items-start gap-2">
            <span className="kb-tabular flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--kb-strawberry-soft)] text-[10px] font-black text-[var(--kb-strawberry-deep)]">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3.5 flex w-full max-w-[290px] flex-col gap-2">
        {status.canRetry && (
          <KittyButton
            variant="primary"
            size="sm"
            className="w-full"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={onRequestCamera}
          >
            Thử mở lại Camera
          </KittyButton>
        )}
        <KittyButton
          variant="butter"
          size="sm"
          className="w-full"
          leftIcon={<UploadSlotPhotoIcon className="h-4 w-4" />}
          onClick={onTriggerUpload}
        >
          Dùng ảnh từ thư viện (Mix Mode)
        </KittyButton>
      </div>
    </div>
  );
}
