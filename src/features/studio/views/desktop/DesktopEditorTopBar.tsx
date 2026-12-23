"use client";

import Link from "next/link";
import { EditorBackCaptureIcon } from "@/components/icons/EditorBackCaptureIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { computeHdDimensions } from "../../core/export-engine";
import type { StudioFrame } from "../../core/studio-types";

interface DesktopEditorTopBarProps {
  activeFrame: StudioFrame | null;
  shotCount: number;
  canPrint: boolean;
  onBackToCapture: () => void;
  onOpenExport: () => void;
}

export function DesktopEditorTopBar({
  activeFrame,
  shotCount,
  canPrint,
  onBackToCapture,
  onOpenExport,
}: DesktopEditorTopBarProps) {
  const size = activeFrame && computeHdDimensions(activeFrame.canvasWidth, activeFrame.canvasHeight);
  return (
    <header className="z-[var(--z-header)] flex shrink-0 items-center gap-6 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] px-6 py-3">
      <KittyButton
        variant="neutral"
        onClick={onBackToCapture}
        className="rounded-[var(--kb-radius-pill)] px-4"
        leftIcon={<EditorBackCaptureIcon />}
      >
        Buồng chụp
      </KittyButton>
      <div className="min-w-0 flex-1 border-l border-[var(--kb-ink-line)] pl-6">
        <h1 className="truncate text-lg font-extrabold">{activeFrame?.name ?? "Chỉnh ảnh"}</h1>
        <p className="kb-tabular text-xs text-[var(--kb-ink-soft)]">
          {shotCount} ảnh {size && `· ${size.width} × ${size.height} px`}
        </p>
      </div>
      <Link
        href="/gallery"
        className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
      >
        <GalleryAlbumNavIcon className="size-5" />
        Ảnh của bạn
      </Link>
      <KittyButton disabled={!canPrint} leftIcon={<ExportPrintIcon />} onClick={onOpenExport}>
        In ảnh
      </KittyButton>
    </header>
  );
}
