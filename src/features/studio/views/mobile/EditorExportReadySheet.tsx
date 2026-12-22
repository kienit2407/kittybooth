"use client";

import { useEffect, useState } from "react";
import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySheet } from "@/components/ui/KittySheet";
import { kittyToast } from "@/components/ui/KittyToast";
import { renderCompositeCanvas } from "../../core/canvas-renderer";
import {
  formatKittyBoothFilename,
  type RecordedVideoClip,
  type StudioFrame,
} from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";

interface EditorExportReadySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFrame: StudioFrame | null;
  assets: EditorAssetsState;
  recordedClip: RecordedVideoClip | null;
  onBackToCapture: () => void;
}

export function EditorExportReadySheet({
  open,
  onOpenChange,
  activeFrame,
  assets,
  recordedClip,
  onBackToCapture,
}: EditorExportReadySheetProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exportFilename, setExportFilename] = useState<string>(() =>
    formatKittyBoothFilename("png"),
  );
  const [rendering, setRendering] = useState(false);

  const editor = useEditorStore();

  useEffect(() => {
    if (!open || !activeFrame) {
      setPreviewUrl(null);
      return;
    }

    let revoked = false;
    let createdUrl: string | null = null;
    setPreviewUrl(null);
    setRendering(true);
    setExportFilename(formatKittyBoothFilename("png"));

    try {
      const canvas = document.createElement("canvas");
      canvas.width = activeFrame.canvasWidth;
      canvas.height = activeFrame.canvasHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        setRendering(false);
        return;
      }

      renderCompositeCanvas(ctx, {
        width: canvas.width,
        height: canvas.height,
        frame: activeFrame,
        frameImage: assets.frameImage,
        slotAssignments: editor.slotAssignments,
        slotTransforms: editor.slotTransforms,
        shotImagesById: assets.shotImagesById,
        basicBg: editor.basicBg,
        filterId: editor.activeFilterId,
        filterIntensity: editor.filterIntensity,
        dateStamp: editor.dateStamp,
        textLayers: editor.textLayers,
        stickerLayers: editor.stickerLayers,
        stickerImagesByUrl: assets.stickerImagesByUrl,
        resolveFont: assets.resolveCanvasFont,
        highlightedSlotIndex: null,
      });

      canvas.toBlob(
        (blob) => {
          if (revoked) return;
          if (blob) {
            createdUrl = URL.createObjectURL(blob);
            setPreviewUrl(createdUrl);
          }
          setRendering(false);
        },
        "image/png",
        1,
      );
    } catch {
      if (!revoked) {
        setPreviewUrl(null);
        setRendering(false);
      }
    }

    return () => {
      revoked = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [
    activeFrame,
    assets.assetsVersion,
    assets.frameImage,
    assets.resolveCanvasFont,
    assets.shotImagesById,
    assets.stickerImagesByUrl,
    editor.activeFilterId,
    editor.basicBg,
    editor.dateStamp,
    editor.filterIntensity,
    editor.slotAssignments,
    editor.slotTransforms,
    editor.stickerLayers,
    editor.textLayers,
    open,
  ]);

  const handleDownloadPng = () => {
    if (!previewUrl) return;
    const anchor = document.createElement("a");
    anchor.href = previewUrl;
    anchor.download = exportFilename;
    anchor.click();
    kittyToast.success({
      id: "export-png-done",
      title: `Đã tải ${exportFilename}`,
    });
  };

  const handleDownloadClip = () => {
    if (!recordedClip) return;
    const anchor = document.createElement("a");
    anchor.href = recordedClip.objectUrl;
    anchor.download = recordedClip.filename;
    anchor.click();
    kittyToast.success({
      id: "export-video-done",
      title: `Đã tải ${recordedClip.filename}`,
    });
  };

  return (
    <KittySheet
      open={open}
      onOpenChange={onOpenChange}
      title="Sẵn sàng in & xuất ảnh HD!"
      description="Bản ghép 2-layer độ phân giải gốc • Điểm nối trực tiếp sang Phase 6"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 p-3">
          <KittyMascot expression="happy" size={62} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-black text-[var(--kb-ink-deep)]">
              {exportFilename}
            </p>
            <p className="kb-tabular mt-0.5 text-[11px] font-bold text-[var(--kb-ink-soft)]">
              {activeFrame
                ? `${activeFrame.canvasWidth} × ${activeFrame.canvasHeight}px • ${activeFrame.name}`
                : "Ảnh ghép KittyBooth"}
            </p>
          </div>
        </div>

        <div className="kb-checkerboard flex max-h-[260px] items-center justify-center overflow-hidden rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] p-3">
          {rendering ? (
            <div className="kb-skeleton h-48 w-28 rounded-[var(--kb-radius-control)]" />
          ) : previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Bản xem trước xuất ảnh HD"
              className="max-h-[236px] max-w-full rounded-[var(--kb-radius-sm)] object-contain shadow-md"
            />
          ) : (
            <p className="text-xs font-bold text-[var(--kb-ink-soft)]">
              Không thể tạo bản xem trước xuất ảnh.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
          <KittyButton
            variant="primary"
            size="md"
            disabled={!previewUrl || rendering}
            leftIcon={<ExportPrintIcon className="h-4 w-4" />}
            onClick={handleDownloadPng}
          >
            Tải ảnh PNG gốc ngay
          </KittyButton>

          {recordedClip && (
            <KittyButton
              variant="butter"
              size="sm"
              leftIcon={<DownloadClipIcon className="h-4 w-4" />}
              onClick={handleDownloadClip}
            >
              Tải video hậu trường ({recordedClip.extension.toUpperCase()})
            </KittyButton>
          )}
        </div>

        <div className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-3 text-xs font-bold text-[var(--kb-ink-soft)]">
          Hiệu ứng <strong className="text-[var(--kb-ink-deep)]">Print Reveal</strong>, xuất Story 9:16, chia sẻ trực tiếp (Web Share API), mã QR 24h và Thư viện IndexedDB sẽ nối tiếp từ canvas này ở{" "}
          <strong className="text-[var(--kb-ink-deep)]">Phase 6</strong>.
        </div>

        <div className="flex items-center justify-between gap-2">
          <KittyButton
            variant="ghost"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onBackToCapture();
            }}
          >
            ← Quay lại chụp thêm
          </KittyButton>
          <KittyButton
            variant="neutral"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Sửa tiếp
          </KittyButton>
        </div>
      </div>
    </KittySheet>
  );
}
