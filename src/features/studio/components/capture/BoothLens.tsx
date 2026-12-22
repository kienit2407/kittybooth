"use client";

import { computeFillLightColor } from "../../core/studio-types";
import type { Booth } from "../../hooks/useCaptureBooth";
import { CameraViewfinder } from "../../views/mobile/CameraViewfinder";

export function BoothLens({ booth }: { booth: Booth }) {
  const { camera, files, leveler, store, slot } = booth;
  const t = store.toolbar;
  return (
    <div className="booth-lens" style={t.fillLightEnabled ? {
      background: computeFillLightColor(t.fillLightWarmth), padding: 14,
    } : undefined}>
      <CameraViewfinder
        videoRef={camera.videoRef}
        canvasRef={camera.canvasRef}
        status={camera.status}
        flowMode={store.flowMode}
        activeFrame={booth.frame ?? null}
        activeSlotIndex={slot}
        ghostOverlayEnabled={t.ghostOverlayEnabled}
        ghostOpacity={t.ghostOpacity}
        gridEnabled={t.gridEnabled}
        poseGuide={t.poseGuide}
        levelerEnabled={t.levelerEnabled}
        levelerReading={leveler.reading}
        onRequestLevelerIOS={() => void leveler.requestIOSPermission()}
        countdown={camera.countdown}
        flashActive={camera.flashActive}
        onRequestCamera={booth.sequence.start}
        onTriggerUpload={() => files.handleTriggerUpload()}
      />
    </div>
  );
}
