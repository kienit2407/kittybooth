"use client";

import { useState } from "react";
import { CameraRefreshIcon } from "@/components/icons/CameraRefreshIcon";
import { CameraSourceIcon } from "@/components/icons/CameraSourceIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cameraSourceLabel } from "../../core/camera-source";
import type { UseCameraCaptureResult } from "../../hooks/useCameraCapture";

interface Props {
  camera: UseCameraCaptureResult;
  locked: boolean;
  onClose?: () => void;
  compact?: boolean;
}

export function CameraSourcePanel({ camera, locked, onClose, compact = false }: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const requesting = camera.status.kind === "requesting";
  const captureLocked = locked || camera.isCapturing || camera.isRecording;
  const busy = captureLocked || requesting;
  const pref = camera.cameraPreference;
  const active = camera.activeCamera;
  const missing = pref && camera.cameraSourcesLoaded && !camera.cameraSourcesError &&
    !camera.cameraSources.some(d => d.deviceId === pref.deviceId);

  async function refresh() {
    if (busy || refreshing) return;
    setRefreshing(true);
    try { await camera.refreshCameraSources(); } finally { setRefreshing(false); }
  }

  async function select(id: string | null) {
    if (busy) return;
    if (await camera.selectCameraSource(id)) onClose?.();
  }

  return <section className={compact ? "space-y-2" : "rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3 space-y-2.5"} aria-label="Nguồn camera">
    {compact ? <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]"><CameraSourceIcon className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-[var(--kb-ink-deep)]">Thiết bị kết nối</p>
        </div>
      </div>
      <button type="button" aria-label="Tìm lại camera" aria-busy={refreshing} disabled={busy || refreshing}
        className="kb-hover-icon-btn grid size-11 shrink-0 place-items-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] active:translate-y-[2px] disabled:opacity-50"
        onClick={() => void refresh()}><CameraRefreshIcon className={`size-5 ${refreshing ? "motion-safe:animate-spin" : ""}`} /></button>
    </div> : <div className="flex items-start gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)] text-[var(--kb-ink-deep)]"><CameraSourceIcon className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-black text-[var(--kb-ink-deep)]">Nguồn camera</p>
        <p className="mt-0.5 text-xs font-semibold text-[var(--kb-ink-soft)]">Camera máy, USB hoặc máy ảnh qua capture card.</p>
        {active && camera.status.kind === "ready" && <p className="mt-1 break-words text-xs font-bold text-[var(--kb-success)]" role="status">
          Đang dùng: {active.label}
        </p>}
        {pref && <p className="mt-1 break-words text-[11px] font-bold text-[var(--kb-ink-soft)]">Camera đã chọn: {pref.label || "Camera đã chọn"}</p>}
      </div>
    </div>}
    {requesting && <div className="space-y-1.5 rounded-xl bg-[var(--kb-butter-soft)] p-2">
      <p role="status" className="text-xs font-bold text-[var(--kb-ink-soft)]">Đang kết nối{camera.status.kind === "requesting" && camera.status.sourceLabel ? ": " + camera.status.sourceLabel : " camera"}…</p>
      <KittyButton variant="neutral" size="sm" className="w-full min-h-11 text-xs" disabled={captureLocked} onClick={camera.cancelCameraRequest}>Hủy kết nối</KittyButton>
    </div>}
    {camera.status.kind === "error" && !captureLocked && <p role="alert" className="rounded-xl bg-[var(--kb-warning-soft)] p-2 text-xs font-bold text-[var(--kb-warning-edge)]">{camera.status.title}. Chọn camera khác hoặc thử lại.</p>}
    {!camera.cameraSourcesLoaded ? <div className="kb-skeleton h-14 rounded-[var(--kb-radius-control)]" role="status" aria-label="Đang tìm camera" /> :
      camera.cameraSourcesError ? <p role="alert" className="text-xs font-bold text-[var(--kb-danger-edge)]">Không đọc được danh sách camera. Thử tìm lại.</p> :
      camera.cameraSources.length === 0 ? <p className="text-xs font-semibold text-[var(--kb-ink-soft)]">Chưa thấy camera. Kết nối thiết bị và kiểm tra quyền truy cập.</p> : (
      <div className={compact ? "overflow-hidden rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] divide-y divide-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]" : "space-y-1.5"}>
        {camera.cameraSources.map((device, index) => {
          const current = active?.deviceId === device.deviceId && camera.status.kind === "ready";
          return <button type="button" key={device.deviceId} disabled={busy}
            aria-pressed={current} data-camera-device={device.deviceId}
            onClick={() => select(device.deviceId)}
            className={compact
              ? "flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-bold text-[var(--kb-ink-deep)] transition-colors aria-pressed:bg-[var(--kb-mint-soft)] disabled:opacity-50"
              : "flex min-h-11 w-full items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 py-2 text-left text-xs font-bold text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-ink-line)] transition-colors hover:border-[var(--kb-butter-deep)] aria-pressed:border-[var(--kb-mint)] aria-pressed:bg-[var(--kb-mint-soft)] disabled:opacity-50"}>
            <span className="min-w-0 break-words">{cameraSourceLabel(device,index)}</span>
            {current && <span className={compact ? "shrink-0 text-[10px] font-extrabold text-[var(--kb-success)]" : "shrink-0 rounded-full bg-[var(--kb-success)] px-2 py-1 text-[10px] font-extrabold text-[var(--kb-surface-card)]"}>Đang dùng</span>}
          </button>;
        })}
      </div>)}
    {compact && pref && !missing && active?.deviceId !== pref.deviceId && <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">Camera đã chọn: {pref.label || "Camera đã chọn"}</p>}
    {missing && <p role="alert" className="rounded-xl bg-[var(--kb-warning-soft)] p-2 text-xs font-bold text-[var(--kb-warning-edge)]">Camera đã ghi nhớ chưa kết nối. Cắm lại hoặc chọn nguồn khác.</p>}
    {captureLocked && <p role="status" className="text-xs font-semibold text-[var(--kb-ink-soft)]">Dừng chụp/quay trước khi đổi nguồn.</p>}
    {camera.cameraPreferenceStorageError && <p role="alert" className="text-xs font-bold text-[var(--kb-warning-edge)]">Trình duyệt đang chặn lưu cài đặt. Máy ảnh vẫn dùng được trong phiên này.</p>}
    <div className="flex flex-wrap gap-2">
      <KittyButton variant="neutral" size="sm" disabled={busy} className="flex-1 min-h-11 text-xs" onClick={() => select(null)}>Camera mặc định</KittyButton>
      {!compact && <KittyButton variant="ghost" size="sm" disabled={busy || refreshing} className="min-h-11 text-xs" onClick={() => void refresh()}>Tìm lại</KittyButton>}
    </div>
    <p className="text-[11px] font-semibold text-[var(--kb-ink-soft)]">{compact ? (camera.cameraSources.some(device => !device.label) ? "Cho phép camera để xem tên thiết bị. Không xin microphone." : "Chỉ dùng camera, không xin microphone.") : "Tên thiết bị có thể chỉ hiện sau khi cho phép camera. KittyBooth không xin microphone."}</p>
  </section>;
}
