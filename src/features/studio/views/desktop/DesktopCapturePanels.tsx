"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CloseModalIcon } from "@/components/icons/CloseModalIcon";
import { KittyDialog } from "@/components/ui/KittyDialog";
import { BeautyPanelContent } from "../../components/capture/BeautyPanelContent";
import { FramePickerContent } from "../../components/capture/FramePickerContent";
import "../../components/capture/booth.css";
import type { Booth } from "../../hooks/useCaptureBooth";

export function DesktopCapturePanels({ booth }: { booth: Booth }) {
  const { panel, open, files, catalog, camera, store } = booth;
  const reduced = useReducedMotion();
  const beautyOpen = panel === "beauty";
  const frameOpen = panel === "frame";

  useEffect(() => {
    if (!beautyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [beautyOpen, open]);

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

      {/* Centered Wide Desktop Dialog for Frame Picker (4-5 columns, zero mobile drag handle) */}
      <KittyDialog
        open={frameOpen}
        onOpenChange={(next) => open(next ? "frame" : null)}
        title="Chọn khung ảnh"
        description="Lọc theo khổ ảnh hoặc danh mục, bấm vào khung để dùng ngay."
        className="w-[min(960px,calc(100vw-48px))] max-w-4xl"
      >
        <FramePickerContent
          categories={catalog.categories}
          frames={catalog.frames}
          totalFrames={catalog.totalFrames}
          hasMore={catalog.hasMore}
          loadingMore={catalog.loadingMore}
          activeFrame={store.activeFrame}
          selectedCategory={catalog.selectedCategory}
          selectedLayoutPreset={catalog.selectedLayoutPreset}
          searchQuery={catalog.searchQuery}
          loading={catalog.loading}
          error={catalog.error}
          ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
          ghostOpacity={store.toolbar.ghostOpacity}
          shootExtra={store.shootExtra}
          onSelectCategory={catalog.setSelectedCategory}
          onSelectLayoutPreset={catalog.setSelectedLayoutPreset}
          onChangeSearch={catalog.setSearchQuery}
          onLoadMore={catalog.loadMore}
          onResetFilters={catalog.resetFilters}
          onRetry={catalog.retry}
          onSelectFrame={(frame) => {
            files.handleSelectFrame(frame);
            open(null);
          }}
          onToggleGhost={(ghostOverlayEnabled) =>
            store.updateToolbar({ ghostOverlayEnabled })
          }
          onChangeGhostOpacity={(ghostOpacity) =>
            store.updateToolbar({ ghostOpacity })
          }
          onToggleShootExtra={(enabled) => store.setShootExtra(enabled)}
          gridClassName="grid-cols-4 lg:grid-cols-5 gap-3"
        />
      </KittyDialog>

      {/* Non-Modal Floating Side Panel for Beauty & Fill Light (Zero scrim/blur over mirror) */}
      <AnimatePresence>
        {beautyOpen && (
          <motion.aside
            aria-label="Làm đẹp và đèn trợ sáng"
            initial={reduced ? false : { opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[74px] right-5 z-[var(--z-popover)] flex max-h-[calc(100dvh-92px)] w-[352px] flex-col overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-bento)]"
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--kb-ink-line)] px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-base font-black text-[var(--kb-ink-deep)]">
                  Làm đẹp & Đèn sáng
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[var(--kb-ink-soft)]">
                  {camera.engineMode === "webgl"
                    ? "Hiệu ứng WebGL hiển thị trực tiếp trên gương."
                    : "Thiết bị đang dùng chế độ chỉnh sáng cơ bản."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng bảng làm đẹp"
                onClick={() => open(null)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)] shadow-[0_2px_0_var(--kb-ink-line-strong)] transition-all hover:bg-[var(--kb-paper-grid)] hover:text-[var(--kb-ink-deep)] active:translate-y-[1px]"
              >
                <CloseModalIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="kb-scroll-contain min-h-0 flex-1 overflow-y-auto p-4">
              <BeautyPanelContent
                beauty={store.beauty}
                fillLightEnabled={store.toolbar.fillLightEnabled}
                fillLightWarmth={store.toolbar.fillLightWarmth}
                fillLightIntensity={store.toolbar.fillLightIntensity}
                onChangeBeauty={store.setBeautyField}
                onApplyPreset={store.setBeautyPreset}
                onToggleFillLight={(fillLightEnabled) =>
                  store.updateToolbar({ fillLightEnabled })
                }
                onChangeFillWarmth={(fillLightWarmth) =>
                  store.updateToolbar({ fillLightWarmth })
                }
                onChangeFillIntensity={(fillLightIntensity) =>
                  store.updateToolbar({ fillLightIntensity })
                }
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
