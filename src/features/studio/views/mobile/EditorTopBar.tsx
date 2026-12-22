"use client";

import { EditorBackCaptureIcon } from "@/components/icons/EditorBackCaptureIcon";
import type { StudioFrame } from "../../core/studio-types";

interface EditorTopBarProps {
  activeFrame: StudioFrame | null;
  shotCount: number;
  onBackToCapture: () => void;
}

export function EditorTopBar({
  activeFrame,
  shotCount,
  onBackToCapture,
}: EditorTopBarProps) {
  return (
    <header
      className="z-[var(--z-header)] flex shrink-0 items-center gap-4 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-3 pb-2"
      style={{ paddingTop: "max(8px, env(safe-area-inset-top))" }}
    >
      <button
        type="button"
        onClick={onBackToCapture}
        aria-label="Quay lại buồng chụp"
        className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-[var(--kb-radius-control)] px-2 text-sm font-extrabold transition-colors hover:bg-[var(--kb-paper)]"
      >
        <EditorBackCaptureIcon />
        Buồng chụp
      </button>
      <h1 className="min-w-0 flex-1 truncate border-l border-[var(--kb-ink-line)] pl-4 text-base font-extrabold">
        {activeFrame?.name ?? "Chỉnh ảnh"}
      </h1>
      <span className="kb-tabular text-xs text-[var(--kb-ink-soft)]">{shotCount} ảnh</span>
    </header>
  );
}
