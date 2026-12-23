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
import {
  CatEarProgressGarland,
  FairyLightGarland,
  StudioBackdropAccents,
} from "./DesktopBoothDecor";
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
  const filledSlots = new Set(b.store.shots.map((s) => s.slotIndex));
  const trayMascotExpression = b.full
    ? "happy"
    : b.running
      ? "countdown"
      : "peek";

  return (
    <div
      className="desk-capture"
      data-fill-light={t.fillLightEnabled}
      style={
        fillLightBg
          ? {
              backgroundColor: fillLightBg,
              ["--kb-fill-color" as string]: fillLightBg,
              ["--kb-fill-glow" as string]: String(
                Math.max(0.15, (t.fillLightIntensity - 45) / 55),
              ),
            }
          : undefined
      }
    >
      <StudioBackdropAccents />

      <div className="relative z-[var(--z-sticky)] shrink-0">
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

          <div className="desk-toolbar-dock">
            <div className="booth-tools">
              <CaptureFormats booth={b} />
              <span className="mx-0.5 h-5 border-l border-[var(--kb-ink-line-strong)]/60" />
              <LensTools booth={b} />
            </div>
          </div>

          <Link
            href="/gallery"
            className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
          >
            <GalleryAlbumNavIcon className="size-5" />
            <span>Ảnh của bạn</span>
          </Link>
        </header>
        <FairyLightGarland />
      </div>

      <main className="desk-stage relative z-[1]">
        {/* Left/Center: Harmonious Photobooth Mirror + Bottom Tactile Dock */}
        <section
          className="desk-mirror kb-card-enter"
          style={{ ["--enter-delay" as string]: "0ms" }}
          aria-label="Gương máy ảnh"
        >
          <BoothLens booth={b} />

          {showBottomControls ? (
            <div className="desk-shutter-row">
              <div className="booth-tools">
                <FileAction booth={b} />
              </div>

              <Shutter booth={b} />

              <div className="flex items-center justify-end gap-2 text-xs font-extrabold text-[var(--kb-ink-soft)]">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)] px-3.5 py-1.5 text-[var(--kb-ink-soft)]">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[var(--kb-mint)]"
                  />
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

        {/* Right: Nyan-inspired Two-Tone Illustrated Photo Strip Tray */}
        <aside
          className="desk-tray kb-card-enter"
          style={{ ["--enter-delay" as string]: "90ms" }}
          aria-label="Dải ảnh đang chụp"
        >
          <div className="desk-tray-banner">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="kb-cloud-band-sky flex h-full w-[200%] items-start">
                {[0, 1].map((copy) => (
                  <div key={copy} className="relative h-full w-1/2 shrink-0">
                    <svg
                      className="absolute -top-1 left-[8%] h-9 w-18 opacity-75"
                      viewBox="0 0 90 46"
                      fill="none"
                    >
                      <path
                        d="M14 38h58a11 11 0 0 0 2-21.8A16 16 0 0 0 44 10a13 13 0 0 0-24 7.5A10 10 0 0 0 14 38Z"
                        fill="var(--kb-surface-card)"
                      />
                    </svg>
                    <svg
                      className="absolute top-3 left-[58%] h-7 w-14 opacity-60"
                      viewBox="0 0 90 46"
                      fill="none"
                    >
                      <path
                        d="M14 38h58a11 11 0 0 0 2-21.8A16 16 0 0 0 44 10a13 13 0 0 0-24 7.5A10 10 0 0 0 14 38Z"
                        fill="var(--kb-surface-card)"
                      />
                    </svg>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-[1] flex items-end justify-between gap-2 px-4 pt-3 pb-2.5">
              <div className="min-w-0">
                <span className="inline-block rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)]/85 px-2 py-0.5 text-[10px] font-black tracking-wide text-[var(--kb-strawberry-deep)] uppercase">
                  Photo Strip
                </span>
                <h1 className="mt-1 truncate font-[family-name:var(--font-display)] text-xl leading-tight font-extrabold text-[var(--kb-ink-deep)]">
                  {b.frameFirst ? (b.frame?.name ?? "Khung ảnh") : "Dải ảnh của bạn."}
                </h1>
              </div>

              <KittyMascot
                expression={trayMascotExpression}
                size={52}
                className="kb-cat-peek -mb-3.5 shrink-0"
                label="Mèo KittyBooth cổ vũ chụp ảnh"
              />
            </div>
          </div>

          <div className="desk-tray-body">
            <div className="space-y-1 text-center">
              <CatEarProgressGarland
                total={b.target}
                filledSlots={filledSlots}
                activeSlot={b.slot}
              />
              <ShotStatus booth={b} />
            </div>

            <DesktopFilm booth={b} />

            <div className="space-y-2">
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
          </div>
        </aside>
      </main>

      <DesktopCapturePanels booth={b} />
    </div>
  );
}
