"use client";

import Link from "next/link";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { DownloadHdIcon } from "@/components/icons/DownloadHdIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { NewSessionIcon } from "@/components/icons/NewSessionIcon";
import { QrTransferIcon } from "@/components/icons/QrTransferIcon";
import { QuickShareIcon } from "@/components/icons/QuickShareIcon";
import { StoryExportIcon } from "@/components/icons/StoryExportIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { RecordedVideoClip } from "../../core/studio-types";

interface PrintExportActionsProps {
  ready: boolean;
  dimensionsLabel: string;
  storyOpen: boolean;
  sharing: boolean;
  recordedClip: RecordedVideoClip | null;
  onDownloadHd: () => void;
  onToggleStory: () => void;
  onShareHd: () => void;
  onOpenQr: () => void;
  onDownloadVideo: () => void;
  onCloseSheet: () => void;
  onNewSession: () => void;
}

export function PrintExportActions({
  ready,
  dimensionsLabel,
  storyOpen,
  sharing,
  recordedClip,
  onDownloadHd,
  onToggleStory,
  onShareHd,
  onOpenQr,
  onDownloadVideo,
  onCloseSheet,
  onNewSession,
}: PrintExportActionsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-2">
        <KittyButton
          variant="primary"
          size="md"
          disabled={!ready}
          leftIcon={<DownloadHdIcon className="h-4 w-4" />}
          onClick={onDownloadHd}
        >
          Lưu ảnh HD ({dimensionsLabel})
        </KittyButton>

        <div className="grid grid-cols-2 gap-2">
          <KittyButton
            variant="butter"
            size="sm"
            disabled={!ready}
            leftIcon={<StoryExportIcon className="h-4 w-4" />}
            onClick={onToggleStory}
          >
            {storyOpen ? "Ẩn Story 9:16" : "Xuất Story 9:16"}
          </KittyButton>

          <KittyButton
            variant="neutral"
            size="sm"
            disabled={!ready || sharing}
            leftIcon={<QuickShareIcon className="h-4 w-4" />}
            onClick={onShareHd}
          >
            Chia sẻ nhanh
          </KittyButton>
        </div>

        <KittyButton
          variant="neutral"
          size="sm"
          disabled={!ready}
          leftIcon={<QrTransferIcon className="h-4 w-4" />}
          onClick={onOpenQr}
        >
          Tải bằng mã QR (24h)
        </KittyButton>

        {recordedClip && (
          <KittyButton
            variant="butter"
            size="sm"
            leftIcon={<DownloadClipIcon className="h-4 w-4" />}
            onClick={onDownloadVideo}
          >
            Tải video hậu trường ({recordedClip.extension.toUpperCase()})
          </KittyButton>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-[var(--kb-ink-line)] pt-3">
        <Link
          href="/gallery"
          onClick={onCloseSheet}
          className="group inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 text-xs font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-transform active:translate-y-[2px]"
        >
          <GalleryAlbumNavIcon
            className="h-4 w-4"
            style={{ ["--ni-main" as string]: "var(--kb-peach)" }}
          />
          <span>Ảnh đã chụp</span>
        </Link>

        <KittyButton
          variant="ghost"
          size="sm"
          leftIcon={<NewSessionIcon className="h-4 w-4" />}
          onClick={onNewSession}
        >
          Chụp bộ mới
        </KittyButton>
      </div>
    </>
  );
}
