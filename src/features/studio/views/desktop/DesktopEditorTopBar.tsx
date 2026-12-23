"use client";

import Link from "next/link";
import { EditorBackCaptureIcon } from "@/components/icons/EditorBackCaptureIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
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
  const size =
    activeFrame &&
    computeHdDimensions(activeFrame.canvasWidth, activeFrame.canvasHeight);

  return (
    <header className="z-[var(--z-header)] flex shrink-0 items-center gap-4 border-b border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-6 py-2.5 shadow-[0_6px_18px_-16px_rgba(47,38,35,0.28)]">
      <KittyButton
        variant="neutral"
        onClick={onBackToCapture}
        className="kb-hover-icon-btn rounded-[var(--kb-radius-pill)] border-[1.5px] px-4 shadow-[0_3px_0_var(--kb-ink-line-strong)]"
        leftIcon={<EditorBackCaptureIcon className="size-5" />}
      >
        Buồng chụp
      </KittyButton>

      <div className="flex min-w-0 flex-1 items-center gap-3 border-l border-[var(--kb-ink-line)] pl-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]">
          <KittyMascot expression="print" size={32} animate={false} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-[family-name:var(--font-display)] text-lg leading-tight font-extrabold text-[var(--kb-ink-deep)]">
            {activeFrame?.name ?? "Chỉnh ảnh KittyBooth"}
          </h1>
          <p className="kb-tabular text-xs font-bold text-[var(--kb-ink-soft)]">
            {shotCount} ảnh {size && `· ${size.width} × ${size.height} px HD`}
          </p>
        </div>
      </div>

      <Link
        href="/gallery"
        className="kb-hover-icon-btn group inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-pill)] border-[1.5px] border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-ink-line-strong)] transition-all hover:-translate-y-0.5 hover:bg-[var(--kb-paper-grid)] active:translate-y-[2px]"
      >
        <GalleryAlbumNavIcon className="size-[22px]" />
        <span>Ảnh của bạn</span>
      </Link>

      <KittyButton
        disabled={!canPrint}
        className="kb-hover-icon-btn rounded-[var(--kb-radius-pill)] px-5"
        leftIcon={<ExportPrintIcon className="size-5" />}
        onClick={onOpenExport}
      >
        In ảnh
      </KittyButton>
    </header>
  );
}
