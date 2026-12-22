"use client";

import { DownloadClipIcon } from "@/components/icons/DownloadClipIcon";
import { RecordVideoIcon } from "@/components/icons/RecordVideoIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySheet } from "@/components/ui/KittySheet";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import type { Booth } from "../../hooks/useCaptureBooth";
import { CaptureSheetsHost } from "../../views/mobile/CaptureSheetsHost";
import "./booth.css";

export function BoothPanels({ booth }: { booth: Booth }) {
  const { panel, open, files, catalog, camera, store, sequence } = booth;
  const t = store.toolbar;
  const close = () => open(null);
  const toggle = (name: "frame" | "tools" | "layout" | "beauty") => (value: boolean) =>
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
        layoutOpen={panel === "layout"}
        onLayoutOpenChange={toggle("layout")}
        frameOpen={panel === "frame"}
        onFrameOpenChange={toggle("frame")}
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
        description="Tùy chỉnh đèn bù sáng, khung mờ và cách đếm ngược."
        open={panel === "tools"}
        onOpenChange={toggle("tools")}
      >
        <div className="booth-options">
          <label>
            <span>Chụp liên tiếp tự động</span>
            <KittySwitch
              checked={booth.auto}
              onCheckedChange={(v) => {
                if (v && !t.timerSeconds) store.updateToolbar({ timerSeconds: 3 });
                sequence.setAuto(v);
              }}
            />
          </label>

          <label>
            <span>Đèn bù sáng màn hình</span>
            <KittySwitch
              checked={t.fillLightEnabled}
              onCheckedChange={(fillLightEnabled) =>
                store.updateToolbar({ fillLightEnabled })
              }
            />
          </label>
          {t.fillLightEnabled && (
            <div className="py-2">
              <KittySlider
                label="Độ ấm ánh sáng"
                value={t.fillLightWarmth}
                min={0}
                max={100}
                onValueChange={(fillLightWarmth) =>
                  store.updateToolbar({ fillLightWarmth })
                }
              />
            </div>
          )}

          {booth.frameFirst && booth.frame && (
            <>
              <label>
                <span>Khung mờ căn dáng (Idol)</span>
                <KittySwitch
                  checked={t.ghostOverlayEnabled}
                  onCheckedChange={(ghostOverlayEnabled) =>
                    store.updateToolbar({ ghostOverlayEnabled })
                  }
                />
              </label>
              {t.ghostOverlayEnabled && (
                <div className="py-2">
                  <KittySlider
                    label="Độ rõ khung mờ"
                    value={Math.round(t.ghostOpacity * 100)}
                    min={15}
                    max={85}
                    onValueChange={(val) =>
                      store.updateToolbar({ ghostOpacity: val / 100 })
                    }
                  />
                </div>
              )}
            </>
          )}

          <label>
            <span>Lật gương camera</span>
            <KittySwitch
              checked={t.mirror}
              onCheckedChange={(mirror) => store.updateToolbar({ mirror })}
            />
          </label>

          <label>
            <span>Lưới căn hình 3×3</span>
            <KittySwitch
              checked={t.gridEnabled}
              onCheckedChange={(gridEnabled) => store.updateToolbar({ gridEnabled })}
            />
          </label>

          <label>
            <span>Thước cân bằng</span>
            <KittySwitch
              checked={t.levelerEnabled}
              onCheckedChange={(levelerEnabled) =>
                store.updateToolbar({ levelerEnabled })
              }
            />
          </label>

          <label>
            <span>Âm thanh màn trập</span>
            <KittySwitch
              checked={!t.soundMuted}
              onCheckedChange={(on) => store.updateToolbar({ soundMuted: !on })}
            />
          </label>

          <div className="grid grid-cols-4 gap-1.5 py-3" role="group" aria-label="Gợi ý dáng">
            {(["off", "solo", "couple", "group"] as const).map((poseGuide, i) => (
              <button
                key={poseGuide}
                type="button"
                aria-pressed={poseGuide === t.poseGuide}
                onClick={() => store.updateToolbar({ poseGuide })}
              >
                {["Tắt dáng", "Một người", "Cặp đôi", "Nhóm"][i]}
              </button>
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-2">
            {camera.canRecordVideo && booth.ready && (
              <KittyButton
                variant="neutral"
                leftIcon={<RecordVideoIcon className="size-4" />}
                onClick={() => {
                  void camera.toggleRecording();
                  close();
                }}
              >
                {camera.isRecording ? "Dừng quay hậu trường" : "Quay video hậu trường"}
              </KittyButton>
            )}
            {store.recordedClip && (
              <KittyButton
                variant="ghost"
                onClick={files.handleDownloadClip}
                leftIcon={<DownloadClipIcon className="size-4" />}
              >
                Tải video hậu trường
              </KittyButton>
            )}
          </div>
        </div>
      </KittySheet>
    </>
  );
}
