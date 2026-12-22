"use client";

import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { BoothSettingsIcon } from "@/components/icons/BoothSettingsIcon";
import { CameraShutterIcon } from "@/components/icons/CameraShutterIcon";
import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { FillLightIcon } from "@/components/icons/FillLightIcon";
import { FlipCameraIcon } from "@/components/icons/FlipCameraIcon";
import { FramePickerIcon } from "@/components/icons/FramePickerIcon";
import { GhostOverlayIcon } from "@/components/icons/GhostOverlayIcon";
import { LayoutModeIcon } from "@/components/icons/LayoutModeIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { ShutterStopIcon } from "@/components/icons/ShutterStopIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import type { Booth } from "../../hooks/useCaptureBooth";

type Props = { booth: Booth };

export function CaptureFormats({ booth: b }: Props) {
  return (
    <>
      <button
        type="button"
        onClick={() => b.open("layout")}
        disabled={b.locked}
        aria-pressed={!b.frameFirst}
      >
        <LayoutModeIcon className="size-4" />
        <span>{b.frameFirst ? "Khổ ảnh" : b.store.layoutPreset.replace("x", "×")}</span>
      </button>
      <button
        type="button"
        onClick={() => b.open("frame")}
        disabled={b.locked}
        aria-pressed={b.frameFirst}
      >
        <FramePickerIcon className="size-4" />
        <span>Chọn khung</span>
      </button>
    </>
  );
}

export function LensTools({ booth: b }: Props) {
  const { timerSeconds, fillLightEnabled, ghostOverlayEnabled } = b.store.toolbar;
  return (
    <>
      <button
        type="button"
        disabled={b.locked}
        onClick={b.store.cycleTimer}
        aria-label={`Hẹn giờ ${timerSeconds} giây`}
      >
        <TimerCountdownIcon className="size-4" />
        <span className="kb-tabular">{timerSeconds ? `${timerSeconds}s` : "Tắt"}</span>
      </button>

      <button
        type="button"
        disabled={b.locked}
        onClick={() => b.open("beauty")}
      >
        <BeautySparkleIcon className="size-4" />
        <span>Làm đẹp</span>
      </button>

      <button
        type="button"
        disabled={b.locked}
        aria-pressed={fillLightEnabled}
        onClick={() => b.store.updateToolbar({ fillLightEnabled: !fillLightEnabled })}
      >
        <FillLightIcon className="size-4" />
        <span>Đèn sáng</span>
      </button>

      {b.frameFirst && b.frame && (
        <button
          type="button"
          disabled={b.locked}
          aria-pressed={ghostOverlayEnabled}
          onClick={() =>
            b.store.updateToolbar({ ghostOverlayEnabled: !ghostOverlayEnabled })
          }
        >
          <GhostOverlayIcon className="size-4" />
          <span>Khung mờ</span>
        </button>
      )}

      {b.camera.canFlipCamera && b.ready && (
        <button
          type="button"
          disabled={b.locked || b.camera.isRecording}
          onClick={() => void b.camera.flipCamera()}
        >
          <FlipCameraIcon className="size-4" />
          <span>Đổi cam</span>
        </button>
      )}

      <button
        type="button"
        disabled={b.locked}
        onClick={() => b.open("tools")}
      >
        <BoothSettingsIcon className="size-4" />
        <span>Cài đặt</span>
      </button>
    </>
  );
}

export function FileAction({ booth: b }: Props) {
  return (
    <button
      type="button"
      disabled={b.locked || b.full}
      onClick={() => b.files.handleTriggerUpload()}
    >
      <UploadSlotPhotoIcon className="size-4" />
      <span>{b.retake ? "Thay ảnh" : "Tải ảnh"}</span>
    </button>
  );
}

export function EditAction({ booth: b }: Props) {
  if (b.full) {
    return (
      <button
        type="button"
        className="booth-cta-edit"
        disabled={b.locked}
        onClick={() => void b.edit()}
      >
        <ProceedEditorIcon className="size-4" />
        <span>Trang trí & In ảnh</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className={b.store.shots.length > 0 ? "booth-cta-edit" : undefined}
      disabled={b.locked || !b.store.shots.length}
      onClick={() => void b.edit()}
    >
      <ProceedEditorIcon className="size-4" />
      <span>Chỉnh ảnh</span>
    </button>
  );
}

export function Shutter({ booth: b }: Props) {
  return (
    <button
      type="button"
      className="booth-shutter"
      aria-label={b.action}
      disabled={b.busy}
      data-stop={b.running}
      data-ready-edit={b.full && !b.running}
      onClick={b.press}
    >
      {b.running ? (
        <ShutterStopIcon className="size-6" />
      ) : b.full ? (
        <ProceedEditorIcon className="size-6" />
      ) : (
        <CameraShutterIcon className="size-6" />
      )}
      <span>{b.action}</span>
    </button>
  );
}

export function ShotStatus({ booth: b }: Props) {
  const shot = b.store.shots.find((s) => s.slotIndex === b.slot);
  return (
    <div className="booth-status">
      {b.camera.isRecording && (
        <button
          type="button"
          className="text-[var(--kb-danger)]"
          onClick={() => void b.camera.toggleRecording()}
        >
          Dừng quay · {Math.floor(b.camera.recordingMs / 1000)}s
        </button>
      )}
      <span role="status">{b.hint}</span>
      {b.retake && shot && !b.locked && (
        <>
          <button
            type="button"
            onClick={() => b.store.setRetakeSlotIndex(null)}
          >
            Hủy
          </button>
          <button
            type="button"
            aria-label="Xóa tấm này"
            onClick={() => b.files.handleDeleteShot(shot.id)}
          >
            <DeleteShotIcon className="size-4" />
          </button>
        </>
      )}
    </div>
  );
}
