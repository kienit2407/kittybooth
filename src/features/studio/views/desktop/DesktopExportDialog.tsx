"use client";

import { useEffect, useState } from "react";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { kittyToast } from "@/components/ui/KittyToast";
import { QrTransferDialog } from "../../components/export/QrTransferDialog";
import { StoryExportPanel } from "../../components/export/StoryExportPanel";
import {
  formatKittyBoothFilename,
  type RecordedVideoClip,
  type StudioFrame,
} from "../../core/studio-types";
import type { EditorAssetsState } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useExportFlow } from "../../hooks/useExportFlow";
import { usePrintBake } from "../../hooks/usePrintBake";
import { useStudioStore } from "../../hooks/useStudioStore";
import { PrintExportActions } from "../mobile/PrintExportActions";
import { PrintRevealStage } from "../mobile/PrintRevealStage";

interface DesktopExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFrame: StudioFrame | null;
  assets: EditorAssetsState;
  recordedClip: RecordedVideoClip | null;
  onBackToCapture: () => void;
}

export function DesktopExportDialog({
  open,
  onOpenChange,
  activeFrame,
  assets,
  recordedClip,
  onBackToCapture,
}: DesktopExportDialogProps) {
  const [revealed, setRevealed] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);

  const clearShots = useStudioStore((s) => s.clearShots);
  const resetEditor = useEditorStore((s) => s.resetEditor);

  useEffect(() => {
    if (!open) {
      setRevealed(false);
      setStoryOpen(false);
      setQrDialogOpen(false);
    }
  }, [open]);

  const bake = usePrintBake({
    open,
    activeFrame,
    assets,
    recordedClip,
  });

  const exportFlow = useExportFlow({
    sourceBlob: bake.rendered?.blob ?? null,
    sourceCanvas: bake.rendered?.canvas ?? null,
    filename: bake.rendered?.filename ?? formatKittyBoothFilename("png"),
    videoBlob: recordedClip?.blob ?? null,
    videoFilename: recordedClip?.filename ?? null,
    storyActive: storyOpen && open,
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setRevealed(false);
      setStoryOpen(false);
      setQrDialogOpen(false);
    }
    onOpenChange(nextOpen);
  };

  const handleOpenQr = () => {
    setQrDialogOpen(true);
    void exportFlow.generateQr();
  };

  const handleNewSession = () => {
    handleOpenChange(false);
    clearShots();
    resetEditor();
    onBackToCapture();
    kittyToast.info({
      id: "new-session-started",
      title: "Sẵn sàng cho bộ ảnh mới!",
    });
  };

  return (
    <>
      <KittyDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Ảnh HD của bạn đã in xong!"
        description={
          bake.rendered
            ? `${bake.rendered.width} × ${bake.rendered.height}px • ${bake.rendered.filename}`
            : bake.bakeError
              ? "Không thể xuất ảnh HD"
              : "Đang xuất dải ảnh HD 2×..."
        }
        className="w-[min(780px,calc(100vw-48px))]"
      >
        <div className="grid items-start gap-5 md:grid-cols-12">
          <div className="space-y-2 md:col-span-5">
            <PrintRevealStage
              previewUrl={bake.previewUrl}
              rendering={bake.rendering}
              errorMessage={bake.bakeError}
              revealed={revealed}
              onRetry={bake.retryBake}
              onRevealComplete={() => setRevealed(true)}
              onSkipReveal={() => setRevealed(true)}
            />
            {bake.savedToGallery && (
              <p className="text-center text-xs font-extrabold text-[var(--kb-mint-deep)]">
                Đã tự lưu vào mục &ldquo;Ảnh đã chụp&rdquo; trên trình duyệt
              </p>
            )}
          </div>

          <div className="space-y-3.5 md:col-span-7">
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

            <PrintExportActions
              ready={Boolean(bake.rendered && !bake.rendering)}
              dimensionsLabel={
                bake.rendered ? `${bake.rendered.width}×${bake.rendered.height}` : "PNG"
              }
              storyOpen={storyOpen}
              sharing={exportFlow.sharing}
              recordedClip={recordedClip}
              onDownloadHd={exportFlow.downloadHd}
              onToggleStory={() => setStoryOpen((v) => !v)}
              onShareHd={() => void exportFlow.shareHd()}
              onOpenQr={handleOpenQr}
              onDownloadVideo={exportFlow.downloadVideo}
              onCloseSheet={() => handleOpenChange(false)}
              onNewSession={handleNewSession}
            />
          </div>
        </div>
      </KittyDialog>

      <QrTransferDialog
        open={qrDialogOpen}
        onOpenChange={setQrDialogOpen}
        qrState={exportFlow.qrState}
        onRetry={() => void exportFlow.generateQr()}
        onCopyLink={() => void exportFlow.copyQrLink()}
      />
    </>
  );
}
