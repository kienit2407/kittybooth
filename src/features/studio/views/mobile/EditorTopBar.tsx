"use client";

import { EditorBackCaptureIcon } from "@/components/icons/EditorBackCaptureIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import type { StudioFrame } from "../../core/studio-types";

interface EditorTopBarProps {
  activeFrame: StudioFrame | null;
  shotCount: number;
  onBackToCapture: () => void;
  onOpenExport: () => void;
}

export function EditorTopBar({
  activeFrame,
  shotCount,
  onBackToCapture,
  onOpenExport,
}: EditorTopBarProps) {
  return (
    <header
      className="z-[var(--z-header)] flex shrink-0 items-center justify-between gap-2 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-3 pb-2"
      style={{ paddingTop: "max(10px, env(safe-area-inset-top))" }}
    >
      <button
        type="button"
        onClick={onBackToCapture}
        aria-label="Quay lại chụp thêm ảnh"
        className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
      >
        <EditorBackCaptureIcon className="h-4 w-4" />
        <span>Chụp thêm</span>
      </button>

      <div className="min-w-0 flex-1 text-center">
        <p className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
          {activeFrame ? activeFrame.name : "Chỉnh sửa dải ảnh"}
        </p>
        <p className="kb-tabular truncate text-[10.5px] font-bold text-[var(--kb-ink-soft)]">
          {activeFrame
            ? `${activeFrame.slotCount} ô • ${shotCount} ảnh đã chụp`
            : `${shotCount} ảnh đã chụp`}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          onOpenExport();
        }}
        className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-control)] bg-[var(--kb-strawberry)] px-3 text-xs font-black text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform active:translate-y-[2px]"
      >
        <ExportPrintIcon className="h-4 w-4" />
        <span>In ảnh →</span>
      </button>
    </header>
  );
}
