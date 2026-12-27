"use client";

import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { VersionFooterBadge } from "@/features/updates/components/VersionFooterBadge";
import { CameraSourcePanel } from "./CameraSourcePanel";
import type { Booth } from "../../hooks/useCaptureBooth";

interface BoothSettingsContentProps {
  booth: Booth;
  onClose?: () => void;
}

export function BoothSettingsContent({
  booth,
  onClose,
}: BoothSettingsContentProps) {
  const { camera, files, store, sequence } = booth;
  const t = store.toolbar;

  return (
    <div className="booth-options">
      <CameraSourcePanel camera={camera} locked={booth.cameraSourceLocked} onClose={onClose} />
      <label>
        <span>Chụp liên tiếp tự động</span>
        <KittySwitch
          checked={booth.auto}
          onCheckedChange={(v) => {
            if (v && !t.timerSeconds) store.updateToolbar({ timerSeconds: 3 });
            sequence.setAuto(v);
          }}
        />
      </label>

      {/* BTS Video prominently positioned right near the top (no scrolling needed) */}
      {(camera.canRecordVideo || store.recordedClip) && (
        <div className="flex flex-col gap-2 border-b border-[var(--kb-ink-line)] py-2.5">
          {camera.canRecordVideo && (
            <KittyButton
              variant={camera.isRecording ? "danger" : "butter"}
              size="sm"
              disabled={!booth.ready}
              leftIcon={<RecordVideoIcon className="size-4" />}
              onClick={() => {
                void camera.toggleRecording();
                onClose?.();
              }}
            >
              {camera.isRecording
                ? "Dừng quay video hậu trường (BTS)"
                : booth.ready
                  ? "Quay video hậu trường (BTS)"
                  : "Bật máy ảnh để quay BTS"}
            </KittyButton>
          )}
          {store.recordedClip && (
            <KittyButton
              variant="neutral"
              size="sm"
              leftIcon={<DownloadClipIcon className="size-4" />}
              onClick={files.handleDownloadClip}
            >
              Tải video hậu trường vừa quay
            </KittyButton>
          )}
        </div>
      )}

      <label>
        <span>Lật gương camera</span>
        <KittySwitch
          checked={t.mirror}
          onCheckedChange={(mirror) => store.updateToolbar({ mirror })}
        />
      </label>

      <label>
        <span>Lưới căn hình 3×3</span>
        <KittySwitch
          checked={t.gridEnabled}
          onCheckedChange={(gridEnabled) => store.updateToolbar({ gridEnabled })}
        />
      </label>

      <label>
        <span>Âm thanh màn trập</span>
        <KittySwitch
          checked={!t.soundMuted}
          onCheckedChange={(on) => store.updateToolbar({ soundMuted: !on })}
        />
      </label>

      <div className="flex items-center justify-between gap-2 pt-2.5">
        <span className="text-xs font-extrabold text-[var(--kb-ink-soft)]">
          Phiên bản & Git
        </span>
        <VersionFooterBadge
          onClickOverride={onClose}
        />
      </div>
    </div>
  );
}
