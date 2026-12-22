"use client";

import Link from "next/link";
import { EditorBackCaptureIcon } from "@/components/icons/EditorBackCaptureIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { StudioFrame } from "../../core/studio-types";

interface DesktopEditorTopBarProps {
  activeFrame: StudioFrame | null;
  shotCount: number;
  onBackToCapture: () => void;
  onOpenExport: () => void;
}

export function DesktopEditorTopBar({
  activeFrame,
  shotCount,
  onBackToCapture,
  onOpenExport,
}: DesktopEditorTopBarProps) {
  return (
    <header className="z-[var(--z-header)] flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToCapture}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[1px]"
        >
          <EditorBackCaptureIcon className="h-4 w-4" />
          <span>Quay lại chụp thêm</span>
        </button>

        <div className="hidden sm:block">
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            {activeFrame ? activeFrame.name : "Chỉnh sửa dải ảnh KittyBooth"}
          </p>
          <p className="kb-tabular text-[11px] font-bold text-[var(--kb-ink-soft)]">
            {activeFrame
              ? `${activeFrame.slotCount} ô ảnh • ${shotCount} ảnh đã chụp • Esc để bỏ chọn`
              : `${shotCount} ảnh đã chụp`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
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

        <KittyButton
          variant="primary"
          size="md"
          leftIcon={<ExportPrintIcon className="h-4 w-4" />}
          onClick={onOpenExport}
        >
          In ảnh HD →
        </KittyButton>
      </div>
    </header>
  );
}
