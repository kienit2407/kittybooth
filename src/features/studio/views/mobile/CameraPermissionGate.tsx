"use client";

import { CameraPermissionIcon } from "@/components/icons/CameraPermissionIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyLoader } from "@/components/ui/KittyLoader";
import { KittyMascot } from "@/components/ui/KittyMascot";
import type { CameraStatus } from "../../core/studio-types";

interface CameraPermissionGateProps {
  status: Exclude<CameraStatus, { kind: "ready" }>;
  onRequestCamera: () => void;
  onCancelCameraRequest: () => void;
  onTriggerUpload: () => void;
}

export function CameraPermissionGate({
  status,
  onRequestCamera,
  onCancelCameraRequest,
  onTriggerUpload,
}: CameraPermissionGateProps) {
  if (status.kind === "requesting") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 text-center">
        <KittyLoader
          variant="card"
          expression="camera"
          label="Đang mở ống kính"
          description={status.sourceLabel ? `Đang kết nối ${status.sourceLabel}…` : "Nhấn “Cho phép” trên hộp thoại của trình duyệt nhé."}
        />
        {status.sourceLabel && <KittyButton variant="neutral" size="sm" className="mt-2" onClick={onCancelCameraRequest}>Hủy kết nối</KittyButton>}
      </div>
    );
  }

  if (status.kind === "paused-background") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 text-center">
        <KittyMascot expression="sleepy" size={108} />
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-extrabold text-[var(--kb-ink-deep)]">
          Camera đang tạm nghỉ
        </h2>
        <p className="mt-1 max-w-xs text-xs font-semibold text-[var(--kb-ink-soft)] sm:text-sm">
          KittyBooth đã tự ngắt máy ảnh khi bạn rời tab để giữ quyền riêng tư.
        </p>
        <KittyButton
          variant="primary"
          size="md"
          className="mt-4"
          leftIcon={<CameraPermissionIcon className="h-4 w-4" />}
          onClick={onRequestCamera}
        >
          Mở lại máy ảnh
        </KittyButton>
      </div>
    );
  }

  if (status.kind === "pre-prompt") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-5 py-6 text-center">
        <div className="relative flex w-full max-w-sm flex-col items-center rounded-[var(--kb-radius-bento)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-6 pt-6 pb-6 shadow-[var(--kb-shadow-soft)]">
          <KittyMascot expression="camera" size={136} />
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
            Sẵn sàng vào buồng chụp?
          </h2>
          <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed font-semibold text-[var(--kb-ink-soft)] sm:text-sm">
            Bật máy ảnh để xem gương trực tiếp và chụp liên tiếp, hoặc chọn ảnh có sẵn từ thiết bị.
          </p>
          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <KittyButton
              variant="primary"
              size="md"
              className="w-full flex-1"
              leftIcon={<CameraPermissionIcon className="size-4" />}
              onClick={onRequestCamera}
            >
              Bật máy ảnh
            </KittyButton>
            <KittyButton
              variant="neutral"
              size="md"
              className="w-full flex-1"
              leftIcon={<UploadSlotPhotoIcon className="size-4" />}
              onClick={onTriggerUpload}
            >
              Tải ảnh lên
            </KittyButton>
          </div>
          <p className="mt-3 text-[11px] font-bold text-[var(--kb-ink-soft)]">
            Ảnh xử lý ngay trên máy, không tự tải lên mạng.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-scroll-contain flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-[var(--kb-paper)] px-5 py-4 text-center">
      <KittyMascot expression="oops" size={96} />
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--kb-ink-deep)]">
        {status.title}
      </h2>
      <p className="mt-1 max-w-[290px] text-xs font-semibold text-[var(--kb-ink-soft)]">
        {status.message}
      </p>

      <ol className="mt-3 w-full max-w-[300px] space-y-1.5 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-3 text-left text-[11px] leading-snug font-bold text-[var(--kb-ink)]">
        {status.recoverySteps.map((step, index) => (
          <li key={step} className="flex items-start gap-2">
            <span className="kb-tabular flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--kb-strawberry-soft)] text-[10px] font-black text-[var(--kb-strawberry-deep)]">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3.5 flex w-full max-w-[300px] flex-col gap-2 sm:flex-row">
        {status.canRetry && (
          <KittyButton
            variant="primary"
            size="sm"
            className="w-full flex-1"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={onRequestCamera}
          >
            Thử mở lại
          </KittyButton>
        )}
        <KittyButton
          variant="butter"
          size="sm"
          className="w-full flex-1"
          leftIcon={<UploadSlotPhotoIcon className="h-4 w-4" />}
          onClick={onTriggerUpload}
        >
          Tải ảnh từ máy
        </KittyButton>
      </div>
    </div>
  );
}
