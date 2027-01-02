"use client";

import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { CameraShutterIcon } from "@/components/icons/CameraShutterIcon";
import { DeleteShotIcon } from "@/components/icons/DeleteShotIcon";
import { FaceAccessoryIcon } from "@/components/icons/FaceAccessoryIcon";
import { FaceEffectIcon } from "@/components/icons/FaceEffectIcon";
import { FramePickerIcon } from "@/components/icons/FramePickerIcon";
import { ProceedEditorIcon } from "@/components/icons/ProceedEditorIcon";
import { ShutterStopIcon } from "@/components/icons/ShutterStopIcon";
import { TimerCountdownIcon } from "@/components/icons/TimerCountdownIcon";
import { UploadSlotPhotoIcon } from "@/components/icons/UploadSlotPhotoIcon";
import { countActiveAccessories } from "../../core/face-ar-types";
import type { Booth } from "../../hooks/useCaptureBooth";
import {
  FillLightHeaderPopover,
  GhostHeaderPopover,
  LayoutHeaderPopover,
  PoseHeaderPopover,
  SettingsHeaderPopover,
} from "./BoothHeaderPopovers";

type Props = { booth: Booth };

export function CaptureFormats({ booth: b }: Props) {
  return (
    <>
      <LayoutHeaderPopover booth={b} />
      <button
        type="button"
        onClick={() => b.open(b.panel === "frame" ? null : "frame")}
        disabled={b.locked}
        aria-pressed={b.frameFirst || b.panel === "frame"}
      >
        <FramePickerIcon className="size-[22px] shrink-0" />
        <span>Chọn khung</span>
      </button>
    </>
  );
}

export function LensTools({ booth: b }: Props) {
  const { timerSeconds } = b.store.toolbar;
  const effectActive = Boolean(
    b.store.faceAr.effectSlug && b.store.faceAr.effectIntensity > 0,
  );
  const accCount = countActiveAccessories(b.store.faceAr.accessories);

  return (
    <>
      <button
        type="button"
        disabled={b.locked}
        onClick={b.store.cycleTimer}
        aria-label={`Hẹn giờ ${timerSeconds} giây`}
      >
        <TimerCountdownIcon className="size-[22px] shrink-0" />
        <span className="kb-tabular">{timerSeconds ? `${timerSeconds}s` : "Tắt"}</span>
      </button>

      <button
        type="button"
        disabled={b.locked}
        aria-pressed={b.panel === "beauty"}
        onClick={() => b.open(b.panel === "beauty" ? null : "beauty")}
      >
        <BeautySparkleIcon className="size-[22px] shrink-0" />
        <span>Làm đẹp</span>
      </button>

      <button
        type="button"
        disabled={b.locked}
        aria-pressed={b.panel === "effect" || effectActive}
        onClick={() => b.open(b.panel === "effect" ? null : "effect")}
      >
        <FaceEffectIcon className="size-[22px] shrink-0" />
        <span>Hiệu ứng</span>
      </button>

      <button
        type="button"
        disabled={b.locked}
        aria-pressed={b.panel === "accessory" || accCount > 0}
        onClick={() => b.open(b.panel === "accessory" ? null : "accessory")}
      >
        <FaceAccessoryIcon className="size-[22px] shrink-0" />
        <span>{accCount > 0 ? `Phụ kiện (${accCount})` : "Phụ kiện"}</span>
      </button>

      <FillLightHeaderPopover booth={b} />

      <PoseHeaderPopover booth={b} />

      {b.frameFirst && b.frame && <GhostHeaderPopover booth={b} />}

      <SettingsHeaderPopover booth={b} />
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
      <UploadSlotPhotoIcon className="size-5 shrink-0" />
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
        <ProceedEditorIcon className="size-5 shrink-0" />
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
      <ProceedEditorIcon className="size-5 shrink-0" />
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
      <span aria-hidden="true" className="booth-shutter-ears">
        <span className="booth-shutter-ear booth-shutter-ear-l" />
        <span className="booth-shutter-ear booth-shutter-ear-r" />
      </span>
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
