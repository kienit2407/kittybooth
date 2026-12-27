"use client";

import { useEffect, useState } from "react";
import { CommunityShareButton } from "@/features/community/components/CommunityShareButton";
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

const CARD_BASE =
  "min-h-[64px] flex-col gap-1.5 rounded-[var(--kb-radius-tile)] px-2 text-xs lg:min-h-[96px] lg:gap-2 lg:rounded-[var(--kb-radius-card)] lg:text-sm";
const CARD_NEUTRAL = `${CARD_BASE} border-2 border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] shadow-[0_4px_0_var(--kb-ink-line-strong)] hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--kb-ink-line-strong)]`;

function formatCapturedDate(ts: number): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));
}

function inferFormatLabel(w: number, h: number): string {
  if (!w || !h) return "Ảnh in";
  const r = w / h;
  if (r <= 0.45) return "Dải 1×4";
  if (r <= 0.72) return "Lưới 2×3";
  if (r <= 0.92) return "Lưới 2×2";
  return r <= 1.15 ? "Vuông 1:1" : "Khổ ngang";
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
    return () => URL.revokeObjectURL(url);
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
    onClose();
    onDelete(record.id);
  };

  return (
    <>
      <KittyDialog
        open={Boolean(record)}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        headerTheme="peach"
        mascotExpression="print"
        title={record?.frameName ?? "Chi tiết ảnh đã chụp"}
        description={record ? "Ảnh in lưu cục bộ trên trình duyệt này" : undefined}
        className="w-[min(520px,calc(100vw-24px))] max-h-[90dvh] lg:w-[min(860px,calc(100vw-48px))]"
      >
        {record && (
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-stretch lg:gap-6">
            <div className="flex max-h-[34dvh] items-center justify-center overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2.5 lg:max-h-[62dvh] lg:min-h-[380px] lg:p-5">
              {fullImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fullImageUrl}
                  alt={record.frameName}
                  className="max-h-[29dvh] max-w-full rounded-[4px] object-contain shadow-[var(--kb-print-shadow)] lg:max-h-[54dvh]"
                />
              ) : (
                <div className="kb-skeleton h-52 w-32 rounded-[var(--kb-radius-control)]" />
              )}
            </div>

            <div className="flex flex-col justify-between gap-3">
              <div className="space-y-2.5 lg:space-y-3.5">
                <dl className="grid grid-cols-[0.82fr_1.28fr_0.95fr] gap-1.5 text-center lg:gap-2">
                  {[
                    ["Khổ ảnh", inferFormatLabel(record.width, record.height)],
                    ["Ngày chụp", formatCapturedDate(record.createdAt)],
                    ["Độ phân giải", `${record.width}×${record.height}`],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="min-w-0 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-1.5 py-1.5 lg:px-2 lg:py-2"
                    >
                      <dt className="text-[10px] font-bold text-[var(--kb-ink-soft)] lg:text-[11px]">{label}</dt>
                      <dd className="kb-tabular mt-0.5 whitespace-nowrap text-[11px] font-extrabold text-[var(--kb-ink-deep)] lg:text-xs">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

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

                <KittyButton
                  variant="primary"
                  size="md"
                  className="w-full lg:min-h-13 lg:rounded-[var(--kb-radius-tile)] lg:text-base"
                  leftIcon={<DownloadHdIcon className="h-5 w-5" />}
                  onClick={exportFlow.downloadHd}
                >
                  Tải ảnh HD
                </KittyButton>

                <CommunityShareButton source={record.imageBlob} />
                <div className="grid grid-cols-2 gap-2 lg:gap-3">
                  <KittyButton
                    variant={storyOpen ? "butter" : "neutral"}
                    className={storyOpen ? CARD_BASE : CARD_NEUTRAL}
                    aria-expanded={storyOpen}
                    leftIcon={<StoryExportIcon className="h-5 w-5" />}
                    onClick={() => setStoryOpen((v) => !v)}
                  >
                    {storyOpen ? "Ẩn Story" : "Story 9:16"}
                  </KittyButton>
                  <KittyButton
                    variant="neutral"
                    className={CARD_NEUTRAL}
                    disabled={exportFlow.sharing}
                    leftIcon={<QuickShareIcon className="h-5 w-5" />}
                    onClick={() => void exportFlow.shareHd()}
                  >
                    Chia sẻ
                  </KittyButton>
                  <KittyButton
                    variant="neutral"
                    className={CARD_NEUTRAL}
                    leftIcon={<QrTransferIcon className="h-5 w-5" />}
                    onClick={handleOpenQr}
                  >
                    Tạo mã QR
                  </KittyButton>
                  <KittyButton
                    variant="dangerOutline"
                    className={CARD_BASE}
                    leftIcon={<DeleteRecordIcon className="h-5 w-5" />}
                    onClick={handleDeleteCurrent}
                  >
                    Xóa ảnh
                  </KittyButton>
                </div>
              </div>

              <div className="space-y-2">
                {record.videoBlob && record.videoFilename && (
                  <KittyButton
                    variant="butter"
                    size="sm"
                    className="min-h-11 w-full px-3"
                    leftIcon={<DownloadClipIcon className="h-4 w-4" />}
                    onClick={exportFlow.downloadVideo}
                  >
                    Tải lại video hậu trường
                  </KittyButton>
                )}
                <p className="text-center text-[11px] font-semibold text-[var(--kb-ink-soft)] lg:text-xs">
                  Khi tạo mã QR, ảnh được tải lên máy chủ trong 24 giờ.
                </p>
              </div>
            </div>
          </div>
        )}
      </KittyDialog>

      <QrTransferDialog
        open={qrOpen}
        onOpenChange={setQrOpen}
        qrState={exportFlow.qrState}
        onRetry={() => void exportFlow.generateQr()}
        onCancel={exportFlow.cancelQr}
        onCopyLink={() => void exportFlow.copyQrLink()}
      />
    </>
  );
}
