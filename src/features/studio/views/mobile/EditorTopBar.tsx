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
      className="z-[var(--z-header)] flex shrink-0 items-center gap-3 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-3 pb-2"
      style={{ paddingTop: "max(8px, env(safe-area-inset-top))" }}
    >
      <button
        type="button"
        onClick={onBackToCapture}
        aria-label="Quay lại buồng chụp"
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-all hover:bg-[var(--kb-paper)] active:translate-y-[2px] active:shadow-[var(--kb-shadow-btn-neutral-pressed)]"
      >
        <EditorBackCaptureIcon className="size-4" />
        <span>Buồng chụp</span>
      </button>
      <h1 className="min-w-0 flex-1 truncate text-sm font-extrabold text-[var(--kb-ink-deep)]">
        {activeFrame?.name ?? "Chỉnh ảnh"}
      </h1>
      <span className="kb-tabular shrink-0 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--kb-ink-soft)]">
        {shotCount} ảnh
      </span>
    </header>
  );
}
