"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import type { Booth } from "../../hooks/useCaptureBooth";
import { CaptureSheetsHost } from "../../views/mobile/CaptureSheetsHost";
import { BoothSettingsContent } from "./BoothSettingsContent";

export function BoothPanels({ booth }: { booth: Booth }) {
  const { panel, open, files, catalog, camera, store } = booth;
  const toggle = (name: "frame" | "tools" | "layout" | "beauty" | "effect" | "accessory" | "pose") => (value: boolean) =>
    open(value ? name : null);

  return (
    <>
      <input
        ref={files.fileInputRef}
        type="file"
        hidden
        multiple
        accept="image/*"
        id="kb-mix-mode-upload"
        onChange={(e) => {
          const photos = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          void files.handleFilesSelected(photos);
        }}
      />

      <CaptureSheetsHost
        beautyOpen={panel === "beauty"}
        onBeautyOpenChange={toggle("beauty")}
        effectOpen={panel === "effect"}
        onEffectOpenChange={toggle("effect")}
        accessoryOpen={panel === "accessory"}
        onAccessoryOpenChange={toggle("accessory")}
        layoutOpen={panel === "layout"}
        onLayoutOpenChange={toggle("layout")}
        frameOpen={panel === "frame"}
        onFrameOpenChange={toggle("frame")}
        poseOpen={panel === "pose"}
        onPoseOpenChange={toggle("pose")}
        catalog={catalog}
        engineMode={camera.engineMode}
        onSelectFrame={files.handleSelectFrame}
        onFreeLayout={() => {
          store.setFlowMode("shoot-first");
          files.syncFrameQueryParam(null);
        }}
      />

      <KittySheet
        title="Cài đặt buồng chụp"
        description="Tùy chỉnh tự động chụp, quay BTS và thước căn khung."
        open={panel === "tools"}
        onOpenChange={toggle("tools")}
      >
        <BoothSettingsContent booth={booth} onClose={() => open(null)} />
      </KittySheet>
    </>
  );
}
