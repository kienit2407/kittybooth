"use client";

import Link from "next/link";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { SoundMutedIcon } from "@/components/icons/SoundMutedIcon";
import { SoundOnIcon } from "@/components/icons/SoundOnIcon";
import type { CaptureFlowMode } from "../../core/studio-types";
import { cn } from "@/lib/utils";
import { KittyTabIndicator, KittyTabMotionGroup } from "@/components/ui/KittyTabMotion";

interface CaptureTopBarProps {
  flowMode: CaptureFlowMode;
  fillLightActive?: boolean;
  onChangeFlow: (mode: CaptureFlowMode) => void;
  isRecording: boolean;
  recordingMs: number;
  soundMuted: boolean;
  onToggleSound: () => void;
}

function formatRecordingClock(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function CaptureTopBar({
  flowMode,
  fillLightActive = false,
  onChangeFlow,
  isRecording,
  recordingMs,
  soundMuted,
  onToggleSound,
}: CaptureTopBarProps) {
  return (
    <header
      className={cn(
        "z-[var(--z-header)] flex shrink-0 items-center justify-between gap-2 px-3 pb-2 transition-colors duration-200",
        fillLightActive && "bg-transparent",
      )}
      style={{ paddingTop: "max(10px, env(safe-area-inset-top))" }}
    >
      <Link
        href="/"
        aria-label="Về trang chủ KittyBooth"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
      >
        <ReturnHomeIcon className="h-5 w-5" />
      </Link>

      <div
        role="tablist"
        aria-label="Chọn luồng chụp ảnh"
        className="flex min-w-0 flex-1 items-center justify-center"
      >
        <KittyTabMotionGroup>
        <div className="isolate inline-flex rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)]/80 p-1">
          <button
            type="button"
            role="tab"
            aria-selected={flowMode === "shoot-first"}
            onClick={() => onChangeFlow("shoot-first")}
            className={cn(
              "relative min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] px-3 text-xs font-extrabold transition-colors",
              flowMode === "shoot-first"
                ? "text-[var(--kb-ink-deep)]"
                : "text-[var(--kb-ink-soft)]",
            )}
          >
            {flowMode === "shoot-first" && <KittyTabIndicator className="inset-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-butter)] shadow-[0_2px_0_var(--kb-butter-deep)]" />}
            <span className="relative z-10">Chụp trước</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={flowMode === "frame-first"}
            onClick={() => onChangeFlow("frame-first")}
            className={cn(
              "relative min-h-9 cursor-pointer rounded-[var(--kb-radius-pill)] px-3 text-xs font-extrabold transition-colors",
              flowMode === "frame-first"
                ? "text-[var(--kb-strawberry-fg)]"
                : "text-[var(--kb-ink-soft)]",
            )}
          >
            {flowMode === "frame-first" && <KittyTabIndicator className="inset-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] shadow-[0_2px_0_var(--kb-strawberry-deep)]" />}
            <span className="relative z-10">Chụp theo khung</span>
          </button>
        </div>
        </KittyTabMotionGroup>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isRecording && (
          <div className="kb-tabular flex h-9 items-center gap-1.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-danger)] px-2.5 text-xs font-black text-[var(--kb-strawberry-fg)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--kb-surface-card)]" />
            <span>{formatRecordingClock(recordingMs)}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundMuted ? "Bật âm thanh chụp" : "Tắt âm thanh chụp"}
          className={cn(
            "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-control)] border transition-colors",
            soundMuted
              ? "border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)] text-[var(--kb-ink-soft)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)]",
          )}
        >
          {soundMuted ? (
            <SoundMutedIcon className="h-5 w-5" />
          ) : (
            <SoundOnIcon className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  );
}
