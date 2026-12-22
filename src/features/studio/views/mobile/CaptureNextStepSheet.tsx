"use client";

import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySheet } from "@/components/ui/KittySheet";
import type {
  CaptureFlowMode,
  RecordedVideoClip,
  StudioFrame,
  StudioShot,
} from "../../core/studio-types";

interface CaptureNextStepSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  flowMode: CaptureFlowMode;
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  targetShotCount: number;
  recordedClip: RecordedVideoClip | null;
  onDownloadClip: () => void;
  onClearShots: () => void;
}

export function CaptureNextStepSheet({
  open,
  onOpenChange,
  flowMode,
  activeFrame,
  shots,
  targetShotCount,
  recordedClip,
  onDownloadClip,
  onClearShots,
}: CaptureNextStepSheetProps) {
  const cameraCount = shots.filter((s) => s.source === "camera").length;
  const uploadCount = shots.filter((s) => s.source === "upload").length;

  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Sẵn sàng sang bước Chỉnh sửa!"
      description="Ảnh chụp và ảnh tải lên (Mix Mode) đã được lưu tạm trong phiên Studio"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 p-3">
          <KittyMascot expression="happy" size={64} />
          <div className="min-w-0 flex-1 text-xs font-bold text-[var(--kb-ink)]">
            <p className="text-sm font-black text-[var(--kb-ink-deep)]">
              Đã thu thập {shots.length}/{targetShotCount} tấm ảnh
            </p>
            <p className="mt-0.5 text-[var(--kb-ink-soft)]">
              {cameraCount} ảnh camera • {uploadCount} ảnh tải lên
            </p>
            <p className="mt-0.5 truncate text-[var(--kb-ink-soft)]">
              {flowMode === "frame-first" && activeFrame
                ? `Khung đang chọn: ${activeFrame.name}`
                : "Chế độ Flow A: Chọn khung & hoán đổi ô ở Phase 5"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {shots.map((shot) => (
            <div
              key={shot.id}
              className="relative aspect-square overflow-hidden rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.objectUrl}
                alt={`Tấm ${shot.slotIndex + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded bg-[var(--kb-ink-deep)]/70 px-1 text-[9px] font-black text-[var(--kb-surface-card)]">
                #{shot.slotIndex + 1}
              </span>
            </div>
          ))}
        </div>

        {recordedClip && (
          <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-mint)]/40 bg-[var(--kb-mint-soft)]/70 p-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
                {recordedClip.filename}
              </p>
              <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                Video hậu trường ({recordedClip.extension.toUpperCase()})
              </p>
            </div>
            <KittyButton
              variant="butter"
              size="sm"
              leftIcon={<DownloadClipIcon className="h-4 w-4" />}
              onClick={onDownloadClip}
            >
              Tải video
            </KittyButton>
          </div>
        )}

        <div className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-3 text-xs font-bold text-[var(--kb-ink-soft)]">
          Bộ chỉnh sửa Studio Editor (chọn khung, hoán đổi ô nghiêng, filter
          Hàn Quốc, chữ tiếng Việt Aa, Sticker kéo thả) sẽ nối tiếp trực tiếp
          từ trạng thái Zustand này ở <strong className="text-[var(--kb-ink-deep)]">Phase 5</strong>.
        </div>

        <div className="flex items-center justify-between gap-2">
          <KittyButton
            variant="ghost"
            size="sm"
            onClick={() => {
              onClearShots();
              onOpenChange(false);
            }}
          >
            Chụp lại từ đầu
          </KittyButton>
          <KittyButton
            variant="primary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Tiếp tục chụp thêm
          </KittyButton>
        </div>
      </div>
    </KittySheet>
  );
}
