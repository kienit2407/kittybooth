"use client";

import Link from "next/link";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { SoundMutedIcon } from "@/components/icons/SoundMutedIcon";
import { SoundOnIcon } from "@/components/icons/SoundOnIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { cn } from "@/lib/utils";
import type { CaptureFlowMode } from "../../core/studio-types";

interface DesktopCaptureTopBarProps {
  flowMode: CaptureFlowMode;
  onChangeFlow: (mode: CaptureFlowMode) => void;
  isRecording: boolean;
  recordingMs: number;
  soundMuted: boolean;
  onToggleSound: () => void;
}

function formatRecTime(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function DesktopCaptureTopBar({
  flowMode,
  onChangeFlow,
  isRecording,
  recordingMs,
  soundMuted,
  onToggleSound,
}: DesktopCaptureTopBarProps) {
  return (
    <header className="z-[var(--z-header)] flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-4">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Về trang chủ KittyBooth"
          className="inline-flex h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[1px]"
        >
          <ReturnHomeIcon className="h-4 w-4" />
          <span>Trang chủ</span>
        </Link>

        <div className="flex items-center gap-2">
          <StudioCameraNavIcon
            className="h-5 w-5"
            style={{ ["--ni-main" as string]: "var(--kb-strawberry)" }}
          />
          <span className="text-sm font-black text-[var(--kb-ink-deep)]">
            KittyBooth Studio
          </span>
        </div>
      </div>

      {/* Mode switcher: Flow A vs Flow B */}
      <div
        role="tablist"
        aria-label="Chế độ chụp ảnh"
        className="flex items-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1"
      >
        {(
          [
            { id: "shoot-first", label: "Chụp tự do (Flow A)" },
            { id: "frame-first", label: "Chụp theo khung Idol (Flow B)" },
          ] as const
        ).map((tab) => {
          const active = flowMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeFlow(tab.id)}
              className={cn(
                "min-h-8 cursor-pointer rounded-[var(--kb-radius-pill)] px-4 text-xs font-extrabold transition-all",
                active
                  ? "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                  : "text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        {isRecording && (
          <span className="kb-tabular inline-flex items-center gap-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-danger-soft)] px-3 py-1 text-xs font-black text-[var(--kb-danger)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--kb-danger)]" />
            REC {formatRecTime(recordingMs)}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundMuted ? "Bật âm thanh chụp" : "Tắt âm thanh chụp"}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
        >
          {soundMuted ? (
            <SoundMutedIcon className="h-4 w-4 text-[var(--kb-ink-soft)]" />
          ) : (
            <SoundOnIcon className="h-4 w-4 text-[var(--kb-strawberry)]" />
          )}
        </button>

        <Link
          href="/gallery"
          className="group inline-flex h-10 items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
        >
          <GalleryAlbumNavIcon
            className="h-4 w-4"
            style={{ ["--ni-main" as string]: "var(--kb-peach-deep)" }}
          />
          <span>Ảnh đã chụp</span>
        </Link>
      </div>
    </header>
  );
}
