"use client";

import { useState } from "react";
import { KittySheet } from "@/components/ui/KittySheet";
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
import { PrintExportActions } from "./PrintExportActions";
import { PrintRevealStage } from "./PrintRevealStage";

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
  const [revealed, setRevealed] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);

  const editor = useEditorStore();
  const studio = useStudioStore();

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
    studio.clearShots();
    editor.resetEditor();
    onBackToCapture();
    kittyToast.info({
      id: "new-session-started",
      title: "Sẵn sàng cho bộ ảnh mới!",
    });
  };

  return (
    <>
      <KittySheet
        className="max-h-[94dvh]"
        expandable={false}
        open={open}
        onOpenChange={handleOpenChange}
        title={bake.bakeError ? "Không thể in ảnh" : bake.rendered ? "Ảnh của bạn" : "Đang in ảnh"}
        description={
          bake.rendered
            ? `${bake.rendered.width} × ${bake.rendered.height} px · PNG`
            : bake.bakeError
              ? "Kiểm tra lại khung ảnh."
              : "Đang ghép ảnh vào khung…"
        }
      >
        <div className="space-y-3.5">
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
          {bake.savedToGallery && (
            <p className="text-center text-[11px] font-extrabold text-[var(--kb-mint-deep)]">
              Đã lưu trong mục “Ảnh đã chụp”
            </p>
          )}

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
        </div>
      </KittySheet>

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
