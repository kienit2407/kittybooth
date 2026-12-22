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
    <div className="grid gap-3">
      <KittyButton
        size="lg"
        disabled={!ready}
        leftIcon={<DownloadHdIcon />}
        onClick={onDownloadHd}
      >
        Tải ảnh HD
      </KittyButton>
      <div className="grid grid-cols-3 gap-1">
        <KittyButton
          variant={storyOpen ? "butter" : "ghost"}
          disabled={!ready}
          className="min-h-16 flex-col gap-1 px-1 text-[13px]"
          aria-expanded={storyOpen}
          leftIcon={<StoryExportIcon />}
          onClick={onToggleStory}
        >
          {storyOpen ? "Ẩn Story" : "Story 9:16"}
        </KittyButton>
        <KittyButton
          variant="ghost"
          disabled={!ready || sharing}
          className="min-h-16 flex-col gap-1 px-1 text-[13px]"
          leftIcon={<QuickShareIcon />}
          onClick={onShareHd}
        >
          Chia sẻ
        </KittyButton>
        <KittyButton
          variant="ghost"
          disabled={!ready}
          className="min-h-16 flex-col gap-1 px-1 text-[13px]"
          leftIcon={<QrTransferIcon />}
          onClick={onOpenQr}
        >
          Tạo mã QR
        </KittyButton>
      </div>
      <p className="text-center text-xs text-[var(--kb-ink-soft)]">
        Khi tạo mã QR, ảnh được tải lên máy chủ trong 24 giờ.
      </p>
      {recordedClip && (
        <KittyButton
          variant="neutral"
          leftIcon={<DownloadClipIcon />}
          onClick={onDownloadVideo}
        >
          Tải video hậu trường ({recordedClip.extension.toUpperCase()})
        </KittyButton>
      )}
      <div className="grid grid-cols-2 gap-2 border-t border-[var(--kb-ink-line)] pt-3">
        <Link
          href="/gallery"
          onClick={onCloseSheet}
          className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--kb-radius-control)] text-sm font-extrabold hover:bg-[var(--kb-paper-grid)]"
        >
          <GalleryAlbumNavIcon className="size-5" />
          Ảnh đã chụp
        </Link>
        <KittyButton
          variant="neutral"
          className="px-1 text-sm"
          disabled={!ready}
          leftIcon={<NewSessionIcon />}
          onClick={onNewSession}
        >
          Chụp bộ mới
        </KittyButton>
      </div>
    </div>
  );
}
