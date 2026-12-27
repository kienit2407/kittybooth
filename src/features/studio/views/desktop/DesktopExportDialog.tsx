"use client";

import { motion } from "motion/react";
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
import { isFourPhotoStrip } from "../../core/print-strip";
import { usePrintBake } from "../../hooks/usePrintBake";
import { useStudioStore } from "../../hooks/useStudioStore";
import { DesktopPreviewTabs } from "./DesktopPreviewTabs";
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
        headerTheme="butter"
        mascotExpression="print"
        title={bake.bakeError ? "Không thể in ảnh" : bake.rendered ? "Ảnh của bạn" : "Đang in ảnh"}
        description={
          bake.rendered
            ? `${bake.rendered.width} × ${bake.rendered.height} px · PNG`
            : bake.bakeError
              ? "Kiểm tra lại khung ảnh."
              : "Đang ghép ảnh vào khung…"
        }
        className="w-[min(840px,calc(100vw-48px))]"
      >
        <div className="grid grid-cols-2 items-stretch gap-6">
          <div className="space-y-3 [--kb-print-height:clamp(200px,44dvh,460px)]">
            <DesktopPreviewTabs
              storyOpen={storyOpen}
              disabled={!bake.rendered || bake.rendering}
              onChange={setStoryOpen}
            />
            <div hidden={storyOpen}>
              <PrintRevealStage
                previewUrl={bake.previewUrl}
                stripPrint={open && !storyOpen && isFourPhotoStrip(activeFrame)}
                printEnabled={open && !storyOpen}
                landscapePrint={Boolean(bake.rendered && bake.rendered.width > bake.rendered.height)}
                rendering={bake.rendering}
                errorMessage={bake.bakeError}
                revealed={revealed}
                onRetry={bake.retryBake}
                onRevealComplete={() => setRevealed(true)}
                onSkipReveal={() => setRevealed(true)}
              />
            </div>
            {storyOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="flex justify-center rounded-[var(--kb-radius-card)] bg-[var(--kb-paper-grid)] p-4"
              >
                <div className="relative aspect-[9/16] h-[clamp(300px,52dvh,500px)] overflow-hidden rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]">
                  {exportFlow.generatingStory || !exportFlow.storyPreviewUrl ? (
                    <div className="kb-skeleton h-full w-full" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={exportFlow.storyPreviewUrl}
                      alt="Xem trước ảnh Story 9:16"
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
              </motion.div>
            )}
            {bake.savedToGallery && (
              <p className="text-center text-xs font-extrabold text-[var(--kb-mint-deep)]">
                Đã lưu trong mục “Ảnh đã chụp”
              </p>
            )}
          </div>

          <div className="flex flex-col">
            {storyOpen ? (
              <StoryExportPanel
                hidePreview
                mode={exportFlow.storyMode}
                pastelColor={exportFlow.storyPastelColor}
                previewUrl={exportFlow.storyPreviewUrl}
                generating={exportFlow.generatingStory}
                sharing={exportFlow.sharing}
                onChangeMode={exportFlow.setStoryMode}
                onChangePastelColor={exportFlow.setStoryPastelColor}
                onDownloadStory={() => void exportFlow.downloadStory()}
                onShareStory={() => void exportFlow.shareStory()}
                onBack={() => setStoryOpen(false)}
              />
            ) : (
              <PrintExportActions
                fill
                ready={Boolean(bake.rendered && !bake.rendering)}
                communitySource={bake.rendered?.blob ?? null}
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
            )}
          </div>
        </div>
      </KittyDialog>

      <QrTransferDialog
        open={qrDialogOpen}
        onOpenChange={setQrDialogOpen}
        qrState={exportFlow.qrState}
        onRetry={() => void exportFlow.generateQr()}
        onCancel={exportFlow.cancelQr}
        onCopyLink={() => void exportFlow.copyQrLink()}
      />
    </>
  );
}
