"use client";

import { useCallback, useRef, useState } from "react";
import { MobileCameraSourceSheet } from "./MobileCameraSourceSheet";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import {
  computeFillLightColor,
  type StudioShot,
} from "../../core/studio-types";
import { countActiveAccessories } from "../../core/face-ar-types";
import { useBoothSequence } from "../../hooks/useBoothSequence";
import { useCameraCapture } from "../../hooks/useCameraCapture";
import { useLeveler } from "../../hooks/useLeveler";
import { useSharedStudioCatalog } from "../../hooks/StudioCatalogProvider";
import { useStudioStore } from "../../hooks/useStudioStore";
import { CameraViewfinder } from "./CameraViewfinder";
import { CaptureSheetsHost } from "./CaptureSheetsHost";
import { CaptureThumbZone } from "./CaptureThumbZone";
import { CaptureTopBar } from "./CaptureTopBar";
import { StudioErrorBoundary } from "./StudioErrorBoundary";
import { useMobileCaptureHandlers } from "./useMobileCaptureHandlers";
import { VerticalToolbar } from "./VerticalToolbar";

function MobileCaptureContent() {
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [beautySheetOpen, setBeautySheetOpen] = useState(false);
  const [effectSheetOpen, setEffectSheetOpen] = useState(false);
  const [accessorySheetOpen, setAccessorySheetOpen] = useState(false);
  const [layoutSheetOpen, setLayoutSheetOpen] = useState(false);
  const [frameSheetOpen, setFrameSheetOpen] = useState(false);
  const [poseSheetOpen, setPoseSheetOpen] = useState(false);
  const proceedingToEditorRef = useRef(false);

  const store = useStudioStore();
  const catalog = useSharedStudioCatalog();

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
  const sequence = useBoothSequence(camera);
  const leveler = useLeveler(store.toolbar.levelerEnabled);
  const handlers = useMobileCaptureHandlers(camera);

  const targetShotCount = store.getTargetShotCount();
  const activeSlotIndex = store.getNextSlotIndex();
  const hasBeautyActive =
    store.beauty.smooth > 0 || store.beauty.brighten > 0 || store.beauty.rosy > 0;
  const hasEffectActive = Boolean(
    store.faceAr.effectSlug && store.faceAr.effectIntensity > 0,
  );
  const activeAccessoryCount = countActiveAccessories(store.faceAr.accessories);

  const fillLightActive = store.toolbar.fillLightEnabled;
  const fillColor = fillLightActive
    ? computeFillLightColor(
        store.toolbar.fillLightWarmth,
        store.toolbar.fillLightIntensity,
      )
    : undefined;

  const handleToggleAuto = () => {
    const next = !sequence.auto;
    if (next && !store.toolbar.timerSeconds) {
      store.updateToolbar({ timerSeconds: 3 });
    }
    sequence.setAuto(next);
  };

  return (
    <div
      data-fill-light={fillLightActive}
      style={
        fillColor
          ? {
              backgroundColor: fillColor,
              ["--kb-fill-color" as string]: fillColor,
              ["--kb-fill-glow" as string]: String(
                Math.max(0.15, (store.toolbar.fillLightIntensity - 45) / 55),
              ),
            }
          : undefined
      }
      className={cn(
        "mobile-capture flex h-full w-full flex-col overflow-hidden transition-colors duration-200",
        !fillLightActive && "bg-[var(--kb-surface-studio)]",
      )}
    >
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
        fillLightActive={fillLightActive}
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

      <main
        className={cn(
          "relative min-h-0 flex-1 transition-all duration-200",
          fillLightActive ? "px-5 py-3" : "px-3 pb-2",
        )}
      >
        <div
          className={cn(
            "mobile-mirror relative h-full w-full transition-all duration-200",
            fillLightActive
              ? "rounded-[var(--kb-radius-bento)] bg-transparent p-2"
              : "rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio)] p-1.5 shadow-[var(--kb-shadow-soft)]",
          )}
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
            onToggleGhost={(ghostOverlayEnabled) =>
              store.updateToolbar({ ghostOverlayEnabled })
            }
            onChangeGhostOpacity={(ghostOpacity) =>
              store.updateToolbar({ ghostOpacity })
            }
            gridEnabled={store.toolbar.gridEnabled}
            poseGuide={store.toolbar.poseGuide}
            selectedPoseId={store.selectedPoseId}
            onSelectPoseId={store.setSelectedPoseId}
            onOpenPosePicker={() => setPoseSheetOpen(true)}
            onDismissPose={() => store.selectPoseGuide("off")}
            levelerEnabled={store.toolbar.levelerEnabled}
            levelerReading={leveler.reading}
            onRequestLevelerIOS={() => void leveler.requestIOSPermission()}
            countdown={camera.countdown}
            flashActive={camera.flashActive}
            fullBleed
            onRequestCamera={() => void camera.startCamera()}
            onCancelCameraRequest={camera.cancelCameraRequest}
            onTriggerUpload={() => handlers.handleTriggerUpload()}
          />

            <VerticalToolbar
              expanded={toolbarExpanded}
              onExpandedChange={setToolbarExpanded}
              flowMode={store.flowMode}
              toolbar={store.toolbar}
              hasBeautyActive={hasBeautyActive}
              hasEffectActive={hasEffectActive}
              activeAccessoryCount={activeAccessoryCount}
              canFlipCamera={camera.canFlipCamera && !sequence.running && !camera.isCapturing && !camera.isRecording}
              cameraReady={camera.status.kind === "ready"}
              canRecordVideo={camera.canRecordVideo}
              onToggleGrid={() => store.updateToolbar({ gridEnabled: !store.toolbar.gridEnabled })}
              onToggleMirror={() => store.updateToolbar({ mirror: !store.toolbar.mirror })}
              onToggleRecord={() => void camera.toggleRecording()}
              onOpenCameraSource={() => setSourceOpen(true)}
              isRecording={camera.isRecording}
              onFlipCamera={() => void camera.flipCamera()}
              onToggleFillLight={() =>
                store.updateToolbar({
                  fillLightEnabled: !store.toolbar.fillLightEnabled,
                })
              }
              onChangeFillWarmth={(fillLightWarmth) =>
                store.updateToolbar({ fillLightWarmth })
              }
              onChangeFillIntensity={(fillLightIntensity) =>
                store.updateToolbar({ fillLightIntensity })
              }
              onToggleLeveler={() =>
                store.updateToolbar({
                  levelerEnabled: !store.toolbar.levelerEnabled,
                })
              }
              onCycleTimer={() => store.cycleTimer()}
              onOpenBeauty={() => setBeautySheetOpen(true)}
              onOpenEffects={() => setEffectSheetOpen(true)}
              onOpenAccessories={() => setAccessorySheetOpen(true)}
              onOpenPosePicker={() => setPoseSheetOpen(true)}
              onToggleGhost={() =>
                store.updateToolbar({
                  ghostOverlayEnabled: !store.toolbar.ghostOverlayEnabled,
                })
              }
              onChangeGhostOpacity={(ghostOpacity) =>
                store.updateToolbar({ ghostOpacity })
              }
            />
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
        autoSequence={sequence.auto && store.toolbar.timerSeconds > 0}
        sequenceRunning={sequence.running}
        fillLightActive={fillLightActive}
        ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
        ghostOpacity={store.toolbar.ghostOpacity}
        onToggleGhost={(ghostOverlayEnabled) =>
          store.updateToolbar({ ghostOverlayEnabled })
        }
        onChangeGhostOpacity={(ghostOpacity) =>
          store.updateToolbar({ ghostOpacity })
        }
        recordedClip={store.recordedClip}
        onToggleAutoSequence={handleToggleAuto}
        onShutterPress={() => {
          if (sequence.running) sequence.cancel();
          else sequence.start();
        }}
        onCancelSequence={sequence.cancel}
        onSelectRetakeSlot={(idx) => {
          store.setRetakeSlotIndex(idx);
          kittyToast.info({
            id: "retake-slot",
            title: `Đang chọn chụp lại ô ${idx + 1}`,
            description: "Nhấn nút CHỤP hoặc tải ảnh để thay thế ô này.",
          });
        }}
        onDeleteShot={handlers.handleDeleteShot}
        onTriggerUpload={handlers.handleTriggerUpload}
        onSwapShotSlots={store.swapShotSlots}
        onOpenModeSheet={() =>
          store.flowMode === "frame-first"
            ? setFrameSheetOpen(true)
            : setLayoutSheetOpen(true)
        }
        onProceedEditor={() => {
          if (proceedingToEditorRef.current) return;
          proceedingToEditorRef.current = true;
          sequence.cancel();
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

      <MobileCameraSourceSheet open={sourceOpen} onOpenChange={setSourceOpen}
        camera={camera} locked={sequence.running} />

      <CaptureSheetsHost
        beautyOpen={beautySheetOpen}
        onBeautyOpenChange={setBeautySheetOpen}
        effectOpen={effectSheetOpen}
        onEffectOpenChange={setEffectSheetOpen}
        accessoryOpen={accessorySheetOpen}
        onAccessoryOpenChange={setAccessorySheetOpen}
        layoutOpen={layoutSheetOpen}
        onLayoutOpenChange={setLayoutSheetOpen}
        frameOpen={frameSheetOpen}
        onFrameOpenChange={setFrameSheetOpen}
        poseOpen={poseSheetOpen}
        onPoseOpenChange={setPoseSheetOpen}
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

export function MobileCaptureView() {
  return (
    <StudioErrorBoundary>
      <MobileCaptureContent />
    </StudioErrorBoundary>
  );
}
