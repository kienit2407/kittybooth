"use client";

import Link from "next/link";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import {
  CaptureFormats,
  EditAction,
  FileAction,
  LensTools,
  ShotStatus,
  Shutter,
} from "../../components/capture/BoothControls";
import { BoothLens } from "../../components/capture/BoothLens";
import type { StudioDeepLinkParams } from "../../core/studio-deeplink";
import { computeFillLightColor } from "../../core/studio-types";
import { useBoothKeys } from "../../hooks/useBoothKeys";
import { useCaptureBooth } from "../../hooks/useCaptureBooth";
import { DesktopCapturePanels } from "./DesktopCapturePanels";
import { DesktopFilm } from "./DesktopFilm";
import "./desktop-capture.css";

export function DesktopCaptureView({
  initialDeepLink,
}: {
  initialDeepLink?: StudioDeepLinkParams | null;
}) {
  const b = useCaptureBooth(initialDeepLink);
  useBoothKeys(b);

  const t = b.store.toolbar;
  const fillLightBg = t.fillLightEnabled
    ? computeFillLightColor(t.fillLightWarmth, t.fillLightIntensity)
    : undefined;
  const showBottomControls = b.ready || b.store.shots.length > 0;

  return (
    <div
      className="desk-capture"
      data-fill-light={t.fillLightEnabled}
      style={fillLightBg ? { backgroundColor: fillLightBg } : undefined}
    >
      <header className="desk-header">
        <Link
          href="/"
          className="group flex min-h-11 items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]"
        >
          <KittyMascot expression="peek" size={40} className="translate-y-0.5" />
          <span>
            kitty<span className="text-[var(--kb-strawberry)]">booth</span>
          </span>
        </Link>

        <div className="booth-tools">
          <CaptureFormats booth={b} />
          <span className="mx-1 h-6 border-l border-[var(--kb-ink-line)]" />
          <LensTools booth={b} />
        </div>

        <Link
          href="/gallery"
          className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
        >
          <GalleryAlbumNavIcon className="size-5" />
          <span>Ảnh của bạn</span>
        </Link>
      </header>

      <main className="desk-stage">
        {/* Left/Center: Harmonious Photobooth Mirror + Bottom Tactile Dock */}
        <section className="desk-mirror" aria-label="Gương máy ảnh">
          <BoothLens booth={b} />

          {showBottomControls ? (
            <div className="desk-shutter-row">
              <div className="booth-tools">
                <FileAction booth={b} />
              </div>

              <Shutter booth={b} />

              <div className="flex items-center justify-end gap-2 text-xs font-extrabold text-[var(--kb-ink-soft)]">
                <span className="rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 py-1.5">
                  {b.running
                    ? "Esc để dừng"
                    : b.full
                      ? "Đã đủ ảnh"
                      : b.auto && !b.retake
                        ? "Tự động · Space chụp"
                        : "Chụp từng tấm · Space"}
                </span>
              </div>
            </div>
          ) : (
            <div className="desk-shutter-row desk-shutter-row-idle">
              <p className="text-center text-xs font-extrabold text-[var(--kb-ink-soft)]">
                Bật máy ảnh hoặc tải ảnh ở khung phía trên để bắt đầu · Phím Space chụp nhanh khi máy ảnh sẵn sàng
              </p>
            </div>
          )}
        </section>

        {/* Right: Real-time Physical Photo Strip Tray */}
        <aside className="desk-tray" aria-label="Dải ảnh đang chụp">
          <div className="text-center">
            <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-extrabold text-[var(--kb-ink-deep)]">
              {b.frameFirst ? (b.frame?.name ?? "Khung ảnh") : "Dải ảnh của bạn"}
            </h1>
            <ShotStatus booth={b} />
          </div>

          <DesktopFilm booth={b} />

          <div className="space-y-2.5">
            <p className="text-center text-xs font-bold text-[var(--kb-ink-soft)]">
              {b.retake
                ? "Chụp mới hoặc tải ảnh để thay tấm đang chọn"
                : b.store.shots.length > 0
                  ? "Bấm vào từng ô để chụp lại hoặc xóa"
                  : "Bấm vào ô bất kỳ để thêm ảnh có sẵn"}
            </p>
            <div className="booth-tools justify-center">
              <EditAction booth={b} />
            </div>
          </div>
        </aside>
      </main>

      <DesktopCapturePanels booth={b} />
    </div>
  );
}
