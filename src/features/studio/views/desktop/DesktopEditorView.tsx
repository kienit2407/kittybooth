"use client";

import { useEffect, useState } from "react";
import { EditorDateTabIcon } from "@/components/icons/EditorDateTabIcon";
import { EditorFilterTabIcon } from "@/components/icons/EditorFilterTabIcon";
import { EditorFrameTabIcon } from "@/components/icons/EditorFrameTabIcon";
import { EditorSlotsTabIcon } from "@/components/icons/EditorSlotsTabIcon";
import { EditorStickerTabIcon } from "@/components/icons/EditorStickerTabIcon";
import { EditorTextTabIcon } from "@/components/icons/EditorTextTabIcon";
import { ExportPrintIcon } from "@/components/icons/ExportPrintIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";
import { cn } from "@/lib/utils";
import { COLOR_FILTER_PRESETS } from "../../core/color-filters";
import type { EditorToolTab } from "../../core/editor-types";
import { computeHdDimensions } from "../../core/export-engine";
import type { StudioFrame } from "../../core/studio-types";
import { useEditorAssets } from "../../hooks/useEditorAssets";
import { useEditorStore } from "../../hooks/useEditorStore";
import { useStickerCatalog } from "../../hooks/useStickerCatalog";
import { useStudioCatalog } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { deleteEditorLayerWithUndo } from "../mobile/editor-stage-undo";
import { EditorLiveStage } from "../mobile/EditorLiveStage";
import {
  DesktopDateStampPanel,
  DesktopStickerPanel,
  DesktopTextPanel,
} from "./DesktopEditorDecorPanels";
import {
  DesktopFilterPanel,
  DesktopFramePanel,
  DesktopSlotsPanel,
} from "./DesktopEditorFrameFilterPanels";
import { DesktopEditorTopBar } from "./DesktopEditorTopBar";
import { DesktopExportDialog } from "./DesktopExportDialog";

const TABS: ReadonlyArray<{
  id: EditorToolTab;
  label: string;
  Icon: typeof EditorFrameTabIcon;
}> = [
  { id: "frame", label: "Khung", Icon: EditorFrameTabIcon },
  { id: "slots", label: "Ô ảnh", Icon: EditorSlotsTabIcon },
  { id: "filter", label: "Bộ lọc", Icon: EditorFilterTabIcon },
  { id: "text", label: "Chữ Aa", Icon: EditorTextTabIcon },
  { id: "sticker", label: "Sticker", Icon: EditorStickerTabIcon },
  { id: "date", label: "Ngày", Icon: EditorDateTabIcon },
];

export function DesktopEditorView({
  initialFrameId,
}: {
  initialFrameId?: number | null;
}) {
  const [activeTab, setActiveTab] = useState<EditorToolTab>("frame");
  const [exportOpen, setExportOpen] = useState(false);

  const studio = useStudioStore();
  const editor = useEditorStore();
  const catalog = useStudioCatalog(initialFrameId);
  const stickerCatalog = useStickerCatalog();

  const assets = useEditorAssets({
    activeFrame: studio.activeFrame,
    shots: studio.shots,
    stickerLayers: editor.stickerLayers,
    textLayers: editor.textLayers,
  });

  const slotCount = studio.activeFrame?.slots.length ?? 0;
  const syncSlotsWithShots = editor.syncSlotsWithShots;

  useEffect(() => {
    if (slotCount > 0) {
      syncSlotsWithShots(slotCount, studio.shots);
    }
  }, [slotCount, studio.shots, syncSlotsWithShots]);

  // Desktop keyboard shortcut: Esc clears selection when no dialog/IME/input is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Escape" || e.isComposing || exportOpen) return;
      if (document.querySelector('[role="dialog"]')) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        target.blur();
        return;
      }

      useEditorStore.getState().setSelectedTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exportOpen]);

  const handleBackToCapture = () => {
    setExportOpen(false);
    studio.setStudioStep("capture");
  };

  const handleSelectFrame = (frame: StudioFrame) => {
    studio.setActiveFrame(frame, false);
    editor.syncSlotsWithShots(frame.slots.length, studio.shots);
    kittyToast.success({
      id: "editor-frame-picked",
      title: `Đã đổi khung "${frame.name}"`,
    });
  };

  const selectedSlotIndex =
    editor.selectedTarget?.kind === "slot" ? editor.selectedTarget.slotIndex : 0;
  const selectedTextId =
    editor.selectedTarget?.kind === "text" ? editor.selectedTarget.id : null;
  const hdDims = studio.activeFrame
    ? computeHdDimensions(
        studio.activeFrame.canvasWidth,
        studio.activeFrame.canvasHeight,
      )
    : null;
  const activeFilterLabel =
    COLOR_FILTER_PRESETS.find((f) => f.id === editor.activeFilterId)?.label ??
    "Nguyên bản";

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <DesktopEditorTopBar
        activeFrame={studio.activeFrame}
        shotCount={studio.shots.length}
        onBackToCapture={handleBackToCapture}
        onOpenExport={() => setExportOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Permanent Tool Sidebar (356px) */}
        <aside className="flex h-full w-[356px] shrink-0 flex-col border-r border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)]">
          <div
            role="tablist"
            aria-label="Công cụ chỉnh sửa"
            className="grid grid-cols-6 gap-1 border-b border-[var(--kb-ink-line)] p-2"
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-control)] py-2 text-[10px] font-black transition-colors",
                    active
                      ? "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)] shadow-[0_2px_0_var(--kb-strawberry-deep)]"
                      : "text-[var(--kb-ink-soft)] hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)]",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="kb-scroll-contain min-h-0 flex-1 overflow-y-auto p-4">
            {activeTab === "frame" && (
              <DesktopFramePanel
                catalog={catalog}
                activeFrame={studio.activeFrame}
                basicBg={editor.basicBg}
                onSelectFrame={handleSelectFrame}
                onChangeBasicBg={editor.setBasicBg}
              />
            )}
            {activeTab === "slots" && (
              <DesktopSlotsPanel
                activeFrame={studio.activeFrame}
                shots={studio.shots}
                slotAssignments={editor.slotAssignments}
                slotTransforms={editor.slotTransforms}
                selectedSlotIndex={selectedSlotIndex}
                onSelectSlot={(idx) =>
                  editor.setSelectedTarget({ kind: "slot", slotIndex: idx })
                }
                onAssignShot={editor.assignShotToSlot}
                onSwapSlots={editor.swapSlots}
                onUpdateTransform={editor.updateSlotTransform}
                onResetTransform={editor.resetSlotTransform}
              />
            )}
            {activeTab === "filter" && (
              <DesktopFilterPanel
                activeFilterId={editor.activeFilterId}
                filterIntensity={editor.filterIntensity}
                samplePhotoUrl={studio.shots[0]?.objectUrl ?? null}
                onSelectFilter={editor.setFilter}
                onChangeIntensity={editor.setFilterIntensity}
              />
            )}
            {activeTab === "text" && (
              <DesktopTextPanel
                textLayers={editor.textLayers}
                selectedTextId={selectedTextId}
                onSelectText={(id) =>
                  editor.setSelectedTarget({ kind: "text", id })
                }
                onAddText={() => {
                  editor.addTextLayer();
                  kittyToast.success({
                    id: "text-added",
                    title: "Đã thêm lớp chữ tiếng Việt",
                  });
                }}
                onUpdateText={editor.updateTextLayer}
                onDeleteText={(id) => deleteEditorLayerWithUndo("text", id)}
              />
            )}
            {activeTab === "sticker" && (
              <DesktopStickerPanel
                stickerCatalog={stickerCatalog}
                activeStickers={editor.stickerLayers}
                onAddSticker={(item) => {
                  editor.addStickerLayer(item);
                  kittyToast.success({
                    id: "sticker-added",
                    title: `Đã dán sticker "${item.name}"`,
                  });
                }}
                onDeleteSticker={(id) => deleteEditorLayerWithUndo("sticker", id)}
              />
            )}
            {activeTab === "date" && (
              <DesktopDateStampPanel
                dateStamp={editor.dateStamp}
                onUpdateDateStamp={editor.updateDateStamp}
              />
            )}
          </div>
        </aside>

        {/* Center Full-Height Interactive Live Stage */}
        <EditorLiveStage
          activeFrame={studio.activeFrame}
          assets={assets}
          onQuickOpenSlots={() => setActiveTab("slots")}
        />

        {/* Right Summary & Print Inspector (276px) */}
        <aside className="flex h-full w-[276px] shrink-0 flex-col justify-between border-l border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] p-4">
          <div className="space-y-3">
            <p className="text-xs font-black tracking-wider text-[var(--kb-ink-soft)] uppercase">
              Thông số bản in HD
            </p>
            <div className="space-y-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3 text-xs font-bold">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--kb-ink-soft)]">Khung ảnh</span>
                <span className="truncate font-black text-[var(--kb-ink-deep)]">
                  {studio.activeFrame?.name ?? "Chưa chọn"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--kb-ink-soft)]">Độ phân giải</span>
                <span className="kb-tabular font-black text-[var(--kb-ink-deep)]">
                  {hdDims ? `${hdDims.width} × ${hdDims.height}px` : "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--kb-ink-soft)]">Bộ lọc màu</span>
                <span className="font-black text-[var(--kb-ink-deep)]">
                  {activeFilterLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--kb-ink-soft)]">Chữ &amp; Sticker</span>
                <span className="kb-tabular font-black text-[var(--kb-ink-deep)]">
                  {editor.textLayers.length} chữ • {editor.stickerLayers.length} sticker
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--kb-ink-soft)]">Ngày chụp</span>
                <span className="kb-tabular font-black text-[var(--kb-ink-deep)]">
                  {editor.dateStamp.enabled ? editor.dateStamp.dateText : "Tắt"}
                </span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed font-bold text-[var(--kb-ink-soft)]">
              Mẹo: Kéo trực tiếp ảnh trong khung để căn góc, hoặc kéo chữ/sticker vào thùng rác phía dưới để xóa nhanh.
            </p>
          </div>

          <KittyButton
            variant="primary"
            size="lg"
            className="w-full"
            leftIcon={<ExportPrintIcon className="h-4 w-4" />}
            onClick={() => setExportOpen(true)}
          >
            In ảnh HD &amp; Xuất →
          </KittyButton>
        </aside>
      </div>

      <DesktopExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        activeFrame={studio.activeFrame}
        assets={assets}
        recordedClip={studio.recordedClip}
        onBackToCapture={handleBackToCapture}
      />
    </div>
  );
}
