"use client";

import "../../components/capture/booth.css";
import { useCallback, useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  computeFillLightColor,
  type PoseGuideMode,
  type StudioShot,
} from "../../core/studio-types";
import { useCameraCapture } from "../../hooks/useCameraCapture";
import { useLeveler } from "../../hooks/useLeveler";
import { useStudioCatalog } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { CameraViewfinder } from "./CameraViewfinder";
import { CaptureSheetsHost } from "./CaptureSheetsHost";
import { CaptureThumbZone } from "./CaptureThumbZone";
import { CaptureTopBar } from "./CaptureTopBar";
import { StudioErrorBoundary } from "./StudioErrorBoundary";
import { useMobileCaptureHandlers } from "./useMobileCaptureHandlers";
import { VerticalToolbar } from "./VerticalToolbar";

interface MobileCaptureViewProps {
  initialFrameId?: number | null;
}

const POSE_CYCLE: readonly PoseGuideMode[] = ["off", "solo", "couple", "group"];

function MobileCaptureContent({ initialFrameId }: MobileCaptureViewProps) {
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [beautySheetOpen, setBeautySheetOpen] = useState(false);
  const [layoutSheetOpen, setLayoutSheetOpen] = useState(false);
  const [frameSheetOpen, setFrameSheetOpen] = useState(false);
  const proceedingToEditorRef = useRef(false);

  const store = useStudioStore();
  const catalog = useStudioCatalog(initialFrameId);

  const handleShotCaptured = useCallback((shot: StudioShot) => {
    useStudioStore.getState().commitShot(shot);
  }, []);

  const handleRecordingNotice = useCallback(
    (message: string, tone: "info" | "success" | "error") => {
      kittyToast[tone]({ id: "bts-recording", title: message });
    },
    [],
  );

  const camera = useCameraCapture(handleShotCaptured, handleRecordingNotice);
  const leveler = useLeveler(store.toolbar.levelerEnabled);
  const handlers = useMobileCaptureHandlers(camera);

  const targetShotCount = store.getTargetShotCount();
  const activeSlotIndex = store.getNextSlotIndex();
  const hasBeautyActive =
    store.beauty.smooth > 0 || store.beauty.brighten > 0 || store.beauty.rosy > 0;

  const fillColor = store.toolbar.fillLightEnabled
    ? computeFillLightColor(store.toolbar.fillLightWarmth)
    : undefined;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <input
        id="kb-mix-mode-upload"
        name="mixModeUpload"
        ref={handlers.fileInputRef}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          e.target.value = "";
          void handlers.handleFilesSelected(picked);
        }}
      />

      <CaptureTopBar
        flowMode={store.flowMode}
        onChangeFlow={(mode) => {
          store.setFlowMode(mode);
          if (mode === "frame-first" && !store.activeFrame) {
            setFrameSheetOpen(true);
          }
        }}
        isRecording={camera.isRecording}
        recordingMs={camera.recordingMs}
        soundMuted={store.toolbar.soundMuted}
        onToggleSound={() =>
          store.updateToolbar({ soundMuted: !store.toolbar.soundMuted })
        }
      />

      <main className="relative min-h-0 flex-1 px-3 pb-2.5">
        <div
          style={
            fillColor
              ? {
                  backgroundColor: fillColor,
                  boxShadow: `0 0 26px ${fillColor}, inset 0 0 18px ${fillColor}`,
                }
              : undefined
          }
          className={
            store.toolbar.fillLightEnabled
              ? "relative h-full w-full rounded-[var(--kb-radius-bento)] p-3 transition-all duration-200"
              : "relative h-full w-full rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1 transition-all duration-200"
          }
        >
          <CameraViewfinder
            videoRef={camera.videoRef}
            canvasRef={camera.canvasRef}
            status={camera.status}
            flowMode={store.flowMode}
            activeFrame={store.activeFrame}
            activeSlotIndex={activeSlotIndex}
            ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
            ghostOpacity={store.toolbar.ghostOpacity}
            gridEnabled={store.toolbar.gridEnabled}
            poseGuide={store.toolbar.poseGuide}
            levelerEnabled={store.toolbar.levelerEnabled}
            levelerReading={leveler.reading}
            onRequestLevelerIOS={() => void leveler.requestIOSPermission()}
            countdown={camera.countdown}
            flashActive={camera.flashActive}
            onRequestCamera={() => void camera.startCamera()}
            onTriggerUpload={() => handlers.handleTriggerUpload()}
          />

          {camera.status.kind === "ready" && (
            <VerticalToolbar
              expanded={toolbarExpanded}
              onToggleExpand={() => setToolbarExpanded((v) => !v)}
              flowMode={store.flowMode}
              toolbar={store.toolbar}
              hasBeautyActive={hasBeautyActive}
              canFlipCamera={camera.canFlipCamera}
              canRecordVideo={camera.canRecordVideo}
              isRecording={camera.isRecording}
              onFlipCamera={() => void camera.flipCamera()}
              onToggleFillLight={() =>
                store.updateToolbar({
                  fillLightEnabled: !store.toolbar.fillLightEnabled,
                })
              }
              onToggleLeveler={() =>
                store.updateToolbar({
                  levelerEnabled: !store.toolbar.levelerEnabled,
                })
              }
              onToggleGrid={() =>
                store.updateToolbar({ gridEnabled: !store.toolbar.gridEnabled })
              }
              onCycleTimer={() => store.cycleTimer()}
              onToggleMirror={() =>
                store.updateToolbar({ mirror: !store.toolbar.mirror })
              }
              onOpenBeauty={() => setBeautySheetOpen(true)}
              onToggleRecord={() => void camera.toggleRecording()}
              onCyclePoseGuide={() => {
                const idx = POSE_CYCLE.indexOf(store.toolbar.poseGuide);
                store.updateToolbar({
                  poseGuide: POSE_CYCLE[(idx + 1) % POSE_CYCLE.length],
                });
              }}
              onToggleGhost={() =>
                store.updateToolbar({
                  ghostOverlayEnabled: !store.toolbar.ghostOverlayEnabled,
                })
              }
              onToggleSound={() =>
                store.updateToolbar({ soundMuted: !store.toolbar.soundMuted })
              }
            />
          )}
        </div>
      </main>

      <CaptureThumbZone
        flowMode={store.flowMode}
        layoutPreset={store.layoutPreset}
        shootExtra={store.shootExtra}
        activeFrame={store.activeFrame}
        shots={store.shots}
        targetShotCount={targetShotCount}
        activeSlotIndex={activeSlotIndex}
        retakeSlotIndex={store.retakeSlotIndex}
        cameraReady={camera.status.kind === "ready"}
        isCapturing={camera.isCapturing}
        countdown={camera.countdown}
        recordedClip={store.recordedClip}
        onShutterPress={() => handlers.handleShutterPress(activeSlotIndex)}
        onCancelCountdown={camera.cancelCountdown}
        onSelectRetakeSlot={(idx) => {
          store.setRetakeSlotIndex(idx);
          kittyToast.info({
            id: "retake-slot",
            title: `Đang chọn chụp lại ô #${idx + 1}`,
            description: "Nhấn nút CHỤP hoặc tải ảnh để thay thế ô này.",
          });
        }}
        onDeleteShot={handlers.handleDeleteShot}
        onTriggerUpload={handlers.handleTriggerUpload}
        onOpenModeSheet={() =>
          store.flowMode === "frame-first"
            ? setFrameSheetOpen(true)
            : setLayoutSheetOpen(true)
        }
        onProceedEditor={() => {
          if (proceedingToEditorRef.current) return;
          proceedingToEditorRef.current = true;
          camera.cancelCountdown();
          void (async () => {
            try {
              if (camera.isRecording) {
                await camera.toggleRecording();
              }
              store.setStudioStep("editor");
            } finally {
              proceedingToEditorRef.current = false;
            }
          })();
        }}
        onDownloadClip={handlers.handleDownloadClip}
      />

      <CaptureSheetsHost
        beautyOpen={beautySheetOpen}
        onBeautyOpenChange={setBeautySheetOpen}
        layoutOpen={layoutSheetOpen}
        onLayoutOpenChange={setLayoutSheetOpen}
        frameOpen={frameSheetOpen}
        onFrameOpenChange={setFrameSheetOpen}
        engineMode={camera.engineMode}
        catalog={catalog}
        onSelectFrame={handlers.handleSelectFrame}
        onFreeLayout={() => {
          store.setFlowMode("shoot-first");
          const url = new URL(window.location.href);
          url.searchParams.delete("frameId");
          window.history.replaceState(null, "", url.toString());
        }}
      />
    </div>
  );
}

export function MobileCaptureView(props: MobileCaptureViewProps) {
  return (
    <StudioErrorBoundary>
      <MobileCaptureContent {...props} />
    </StudioErrorBoundary>
  );
}
