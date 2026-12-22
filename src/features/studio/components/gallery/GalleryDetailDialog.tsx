"use client";

import { useEffect, useState } from "react";
import { DeleteRecordIcon } from "@/components/icons/DeleteRecordIcon";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { DownloadHdIcon } from "@/components/icons/DownloadHdIcon";
import { QrTransferIcon } from "@/components/icons/QrTransferIcon";
import { QuickShareIcon } from "@/components/icons/QuickShareIcon";
import { StoryExportIcon } from "@/components/icons/StoryExportIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";
import type { GalleryCaptureRecord } from "../../core/gallery-db";
import { useExportFlow } from "../../hooks/useExportFlow";
import { QrTransferDialog } from "../export/QrTransferDialog";
import { StoryExportPanel } from "../export/StoryExportPanel";

interface GalleryDetailDialogProps {
  record: GalleryCaptureRecord | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

function formatCapturedDate(timestamp: number): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function GalleryDetailDialog({
  record,
  onClose,
  onDelete,
}: GalleryDetailDialogProps) {
  const [fullImageUrl, setFullImageUrl] = useState<string | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!record) {
      setFullImageUrl(null);
      setStoryOpen(false);
      setQrOpen(false);
      return;
    }

    const url = URL.createObjectURL(record.imageBlob);
    setFullImageUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [record]);

  const exportFlow = useExportFlow({
    sourceBlob: record?.imageBlob ?? null,
    filename: record?.filename ?? "KittyBooth.png",
    videoBlob: record?.videoBlob ?? null,
    videoFilename: record?.videoFilename ?? null,
    storyActive: storyOpen && Boolean(record),
  });

  const handleOpenQr = () => {
    setQrOpen(true);
    void exportFlow.generateQr();
  };

  const handleDeleteCurrent = () => {
    if (!record) return;
    const id = record.id;
    onClose();
    onDelete(id);
  };

  return (
    <>
      <KittyDialog
        open={Boolean(record)}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={record?.frameName ?? "Chi tiết ảnh đã chụp"}
        description={
          record
            ? `${formatCapturedDate(record.createdAt)} • ${record.width}×${record.height}px`
            : undefined
        }
        className="w-[min(520px,calc(100vw-24px))]"
      >
        {record && (
          <div className="space-y-3.5">
            <div className="kb-checkerboard flex max-h-[340px] items-center justify-center overflow-hidden rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] p-3">
              {fullImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fullImageUrl}
                  alt={record.frameName}
                  className="max-h-[312px] max-w-full rounded-[var(--kb-radius-sm)] object-contain shadow-md"
                />
              ) : (
                <div className="kb-skeleton h-56 w-36 rounded-[var(--kb-radius-control)]" />
              )}
            </div>

            {storyOpen && (
              <StoryExportPanel
                mode={exportFlow.storyMode}
                pastelColor={exportFlow.storyPastelColor}
                previewUrl={exportFlow.storyPreviewUrl}
                generating={exportFlow.generatingStory}
                sharing={exportFlow.sharing}
                onChangeMode={exportFlow.setStoryMode}
                onChangePastelColor={exportFlow.setStoryPastelColor}
                onDownloadStory={() => void exportFlow.downloadStory()}
                onShareStory={() => void exportFlow.shareStory()}
              />
            )}

            <div className="grid grid-cols-1 gap-2">
              <KittyButton
                variant="primary"
                size="md"
                leftIcon={<DownloadHdIcon className="h-4 w-4" />}
                onClick={exportFlow.downloadHd}
              >
                Tải lại ảnh HD ({record.filename})
              </KittyButton>

              <div className="grid grid-cols-2 gap-2">
                <KittyButton
                  variant="butter"
                  size="sm"
                  leftIcon={<StoryExportIcon className="h-4 w-4" />}
                  onClick={() => setStoryOpen((v) => !v)}
                >
                  {storyOpen ? "Ẩn Story 9:16" : "Xuất Story 9:16"}
                </KittyButton>

                <KittyButton
                  variant="neutral"
                  size="sm"
                  disabled={exportFlow.sharing}
                  leftIcon={<QuickShareIcon className="h-4 w-4" />}
                  onClick={() => void exportFlow.shareHd()}
                >
                  Chia sẻ nhanh
                </KittyButton>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <KittyButton
                  variant="neutral"
                  size="sm"
                  leftIcon={<QrTransferIcon className="h-4 w-4" />}
                  onClick={handleOpenQr}
                >
                  Mã QR (24h)
                </KittyButton>

                <KittyButton
                  variant="danger"
                  size="sm"
                  leftIcon={<DeleteRecordIcon className="h-4 w-4" />}
                  onClick={handleDeleteCurrent}
                >
                  Xóa tấm này
                </KittyButton>
              </div>

              {record.videoBlob && record.videoFilename && (
                <KittyButton
                  variant="butter"
                  size="sm"
                  leftIcon={<DownloadClipIcon className="h-4 w-4" />}
                  onClick={exportFlow.downloadVideo}
                >
                  Tải lại video hậu trường
                </KittyButton>
              )}
            </div>
          </div>
        )}
      </KittyDialog>

      <QrTransferDialog
        open={qrOpen}
        onOpenChange={setQrOpen}
        qrState={exportFlow.qrState}
        onRetry={() => void exportFlow.generateQr()}
        onCopyLink={() => void exportFlow.copyQrLink()}
      />
    </>
  );
}
