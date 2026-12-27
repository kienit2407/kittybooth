"use client";

import Link from "next/link";
import { CommunityShareButton } from "@/features/community/components/CommunityShareButton";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { DownloadHdIcon } from "@/components/icons/DownloadHdIcon";
import { GalleryAlbumNavIcon } from "@/components/icons/GalleryAlbumNavIcon";
import { NewSessionIcon } from "@/components/icons/NewSessionIcon";
import { QrTransferIcon } from "@/components/icons/QrTransferIcon";
import { QuickShareIcon } from "@/components/icons/QuickShareIcon";
import { StoryExportIcon } from "@/components/icons/StoryExportIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { RecordedVideoClip } from "../../core/studio-types";

/** 3D cream card-button: bold border + chunky bottom lip, presses down on click. */
const CARD_BTN =
  "min-h-[76px] flex-col gap-1.5 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-1 text-[13px] shadow-[0_4px_0_var(--kb-ink-line-strong)] hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--kb-ink-line-strong)]";

interface PrintExportActionsProps {
  ready: boolean;
  communitySource: Blob | null;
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
  /** Desktop: stretch to the height of the photo column (top group + bottom group). */
  fill?: boolean;
}

export function PrintExportActions({
  ready,
  communitySource,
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
  fill = false,
}: PrintExportActionsProps) {
  const cardClass = fill ? `${CARD_BTN} !min-h-[148px] gap-3 text-[15px]` : CARD_BTN;
  return (
    <div className={fill ? "flex h-full flex-col justify-center gap-6" : "grid gap-3"}>
      <div className="grid gap-3">
        <KittyButton
          size="lg"
          disabled={!ready}
          leftIcon={<DownloadHdIcon />}
          onClick={onDownloadHd}
        >
          Tải ảnh HD
        </KittyButton>
        <div className="grid grid-cols-3 gap-2.5">
          <KittyButton
            variant={storyOpen ? "butter" : "neutral"}
            disabled={!ready}
            className={cardClass}
            aria-expanded={storyOpen}
            leftIcon={<StoryExportIcon />}
            onClick={onToggleStory}
          >
            {storyOpen ? "Ẩn Story" : "Story 9:16"}
          </KittyButton>
          <KittyButton
            variant="neutral"
            disabled={!ready || sharing}
            className={cardClass}
            leftIcon={<QuickShareIcon />}
            onClick={onShareHd}
          >
            Chia sẻ
          </KittyButton>
          <KittyButton
            variant="neutral"
            disabled={!ready}
            className={cardClass}
            leftIcon={<QrTransferIcon />}
            onClick={onOpenQr}
          >
            Tạo mã QR
          </KittyButton>
        </div>
        <CommunityShareButton source={communitySource} disabled={!ready} />
        <p className="text-center text-xs text-[var(--kb-ink-soft)]">
          Khi tạo mã QR, ảnh được tải lên máy chủ trong 24 giờ.
        </p>
      </div>
      <div className="grid gap-3">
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
    </div>
  );
}
